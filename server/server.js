const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const https = require("https");
const http = require("http");
const { fal } = require("@fal-ai/client");

const app = express();

// ── Create data folders ──
const DATA_DIR = path.join(__dirname, "..", "data");
const GENERATED_DIR = path.join(DATA_DIR, "generated");
const UPLOADED_DIR = path.join(DATA_DIR, "uploaded");
fs.mkdirSync(GENERATED_DIR, { recursive: true });
fs.mkdirSync(UPLOADED_DIR, { recursive: true });
console.log(`  📁 Images will be saved to: ${DATA_DIR}`);

// ── Helper: download a URL to disk ──
function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        const mod = url.startsWith("https") ? https : http;
        const file = fs.createWriteStream(filepath);
        mod.get(url, (res) => {
            res.pipe(file);
            file.on("finish", () => { file.close(); resolve(filepath); });
        }).on("error", (err) => { fs.unlink(filepath, () => { }); reject(err); });
    });
}

// ── Helper: save base64 data URI to disk ──
function saveBase64Image(dataUri, filepath) {
    const matches = dataUri.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) return null;
    const buffer = Buffer.from(matches[2], "base64");
    fs.writeFileSync(filepath, buffer);
    return filepath;
}

// ── Helper: save non-image status to disk ──
function saveStatus(status) {
    const filename = `status_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.json`;
    fs.writeFileSync(path.join(GENERATED_DIR, filename), JSON.stringify({ status }));
    return filename;
}
const PORT = 8000;

// ── Middleware ──
app.use(cors());
app.use(express.json({ limit: "50mb" })); // large limit for base64 images

// ── Serve frontend static files ──
app.use(express.static(path.join(__dirname, "..", "public")));

// ── Serve saved images statically ──
app.use("/data", express.static(path.join(__dirname, "..", "data")));

// ── Mount the external Runpod Router ──
// Removed runpodRoutes

// ── GET /images — list generated images and non-image statuses ──
app.get("/images", (req, res) => {
    try {
        const files = fs.readdirSync(GENERATED_DIR)
            .filter(f => /\.(png|jpg|jpeg|webp|json)$/i.test(f) && !f.endsWith('.meta.json'))
            .sort((a, b) => {
                // Sort by modification time, newest first
                const statA = fs.statSync(path.join(GENERATED_DIR, a));
                const statB = fs.statSync(path.join(GENERATED_DIR, b));
                return statB.mtimeMs - statA.mtimeMs;
            })
            .map(f => {
                if (f.endsWith(".json")) {
                    try {
                        const data = JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, f), "utf-8"));
                        return { type: "status", status: data.status, filename: f };
                    } catch (err) {
                        return null;
                    }
                }
                return {
                    type: "image", url: `/data/generated/${f}`, filename: f,
                    ...(() => {
                        try {
                            const metaFile = path.join(GENERATED_DIR, f.replace(/\.[^.]+$/, '.meta.json'));
                            if (fs.existsSync(metaFile)) return JSON.parse(fs.readFileSync(metaFile, 'utf-8'));
                        } catch (e) { }
                        return {};
                    })()
                };
            })
            .filter(Boolean);
        res.json({ images: files });
    } catch (e) {
        res.json({ images: [] });
    }
});

// ── GET /active — return currently active generation request IDs ──
app.get("/active", (req, res) => {
    const activeList = [];
    for (const [id, gen] of activeGens.entries()) {
        activeList.push({ id, model: gen.model || '' });
    }
    res.json({ activeIds: activeList });
});

// ── POST /save-status — persist a status (e.g. early cancel) to disk ──
app.post("/save-status", (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Missing status" });
    const filename = saveStatus(status);
    console.log(`[save-status] Saved ${status} → ${filename}`);
    return res.json({ ok: true, filename });
});

// ── Valid models whitelist ──
const VALID_MODELS = [
    "nano-banana-pro/edit",
    "nano-banana-pro",
    "nano-banana-2/edit",
    "nano-banana-2",
    "gemini-3-pro-image-preview/edit",
    "gemini-3-pro-image-preview",
];

// ── Active generations store ──
const activeGens = new Map();

// ── POST /generate — submit to queue, return immediately ──
app.post("/generate", async (req, res) => {
    try {
        const { model, prompt, num_images, aspect_ratio, resolution, image_urls, api_key } = req.body;

        // ── Validate required fields ──
        if (!api_key) {
            return res.status(400).json({ error: "Missing API key. Add one in the profile dropdown." });
        }
        if (!prompt || !prompt.trim()) {
            return res.status(400).json({ error: "Prompt is required." });
        }
        if (!model || !VALID_MODELS.includes(model)) {
            return res.status(400).json({ error: `Invalid model. Use one of: ${VALID_MODELS.join(", ")}` });
        }

        // ── Check if this is an edit (image-to-image) model ──
        const isEditModel = model.endsWith("/edit");

        if (isEditModel && (!image_urls || !Array.isArray(image_urls) || image_urls.length === 0)) {
            return res.status(400).json({ error: "Edit models require at least one image. Upload an image first." });
        }

        // ── Build the input payload ──
        const input = {
            prompt: prompt.trim(),
            num_images: Math.min(Math.max(num_images || 1, 1), 4),
            aspect_ratio: aspect_ratio || "9:16",
            resolution: resolution || "2K",
            output_format: "png",
            safety_tolerance: "6",
            sync_mode: true,
        };

        // Only include image_urls for edit models
        if (isEditModel) {
            input.image_urls = image_urls;
        }

        // ── Save uploaded images to disk and track URLs ──
        const savedRefUrls = [];
        if (isEditModel && input.image_urls) {
            for (let i = 0; i < input.image_urls.length; i++) {
                const uri = input.image_urls[i];
                if (uri.startsWith("data:image")) {
                    const ext = uri.match(/^data:image\/(\w+)/)?.[1] || "png";
                    const filename = `upload_${Date.now()}_${i}.${ext}`;
                    const saved = saveBase64Image(uri, path.join(UPLOADED_DIR, filename));
                    if (saved) {
                        savedRefUrls.push(`/data/uploaded/${filename}`);
                        console.log(`  [save] Uploaded image → ${filename}`);
                    }
                } else {
                    // Already a URL (not base64)
                    savedRefUrls.push(uri);
                }
            }
        }

        // ── Submit to fal.ai queue ──
        const falModel = `fal-ai/${model}`;
        console.log(`[generate] Submitting to queue: ${falModel} | Prompt: "${input.prompt.substring(0, 60)}..." | Images: ${input.num_images}`);

        fal.config({ credentials: api_key });
        const queueResult = await fal.queue.submit(falModel, { input });

        const requestId = queueResult.request_id;

        // Store generation info for later status/result/cancel calls
        activeGens.set(requestId, {
            model: falModel,
            api_key,
            prompt: input.prompt,
            resolution: input.resolution,
            aspect_ratio: input.aspect_ratio,
            saved_ref_urls: savedRefUrls,
            status_url: queueResult.status_url,
            response_url: queueResult.response_url,
            cancel_url: queueResult.cancel_url,
        });

        console.log(`[generate] Queued → requestId: ${requestId}`);
        return res.json({ requestId });

    } catch (err) {
        console.error("[generate] Submit error:", err.message || err);
        const message = err.body?.detail || err.message || "Failed to submit generation.";
        return res.status(500).json({ error: message });
    }
});

// ── GET /generate/:requestId/status — poll status ──
app.get("/generate/:requestId/status", async (req, res) => {
    try {
        const gen = activeGens.get(req.params.requestId);
        if (!gen) return res.status(404).json({ error: "Generation not found" });

        fal.config({ credentials: gen.api_key });
        const status = await fal.queue.status(gen.model, {
            requestId: req.params.requestId,
            logs: true,
        });

        return res.json(status);
    } catch (err) {
        console.error("[status] Error:", err.message);
        return res.status(500).json({ error: err.message });
    }
});

// ── GET /generate/:requestId/result — fetch result and save images ──
app.get("/generate/:requestId/result", async (req, res) => {
    try {
        const gen = activeGens.get(req.params.requestId);
        if (!gen) return res.status(404).json({ error: "Generation not found" });

        fal.config({ credentials: gen.api_key });
        const result = await fal.queue.result(gen.model, {
            requestId: req.params.requestId,
        });

        // ── Save generated images to disk ──
        const images = result.data.images || [];
        const savedImages = [];

        for (let i = 0; i < images.length; i++) {
            const img = images[i];
            const ext = img.content_type?.split("/")[1] || "png";
            const filename = `gen_${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${i}.${ext}`;
            const filepath = path.join(GENERATED_DIR, filename);
            try {
                if (img.url && img.url.startsWith("data:")) {
                    saveBase64Image(img.url, filepath);
                } else if (img.url) {
                    await downloadImage(img.url, filepath);
                }
                savedImages.push({ url: `/data/generated/${filename}` });
                // Save metadata alongside the image
                const metaFilename = filename.replace(/\.[^.]+$/, '.meta.json');
                const meta = {
                    prompt: gen.prompt || '',
                    model: gen.model ? gen.model.replace('fal-ai/', '') : '',
                    resolution: gen.resolution || '',
                    aspect: gen.aspect_ratio || '',
                    refs: gen.saved_ref_urls || [],
                };
                fs.writeFileSync(path.join(GENERATED_DIR, metaFilename), JSON.stringify(meta));
                console.log(`  [save] Generated image → ${filename}`);
            } catch (e) {
                console.error(`  [save] Failed to save: ${e.message}`);
            }
        }

        activeGens.delete(req.params.requestId);
        console.log(`[generate] Complete! Got ${savedImages.length} image(s)`);
        return res.json({ images: savedImages });

    } catch (err) {
        activeGens.delete(req.params.requestId);
        console.error("[result] Error:", err.message);
        const statusCode = err.status || 500;
        if (statusCode === 422 || (err.message && err.message.includes("Unprocessable"))) {
            saveStatus("nsfw");
            return res.status(422).json({ error: "nsfw" });
        }
        saveStatus("failed");
        return res.status(statusCode).json({ error: err.message || "Generation failed" });
    }
});

// ── PUT /generate/:requestId/cancel — cancel a queued request ──
app.put("/generate/:requestId/cancel", async (req, res) => {
    try {
        const gen = activeGens.get(req.params.requestId);
        if (!gen) return res.status(404).json({ error: "Generation not found" });

        // Use raw HTTP to cancel (PUT to cancel_url)
        const cancelUrl = gen.cancel_url || `https://queue.fal.run/${gen.model}/requests/${req.params.requestId}/cancel`;
        const mod = cancelUrl.startsWith("https") ? https : http;

        await new Promise((resolve, reject) => {
            const urlObj = new URL(cancelUrl);
            const options = {
                hostname: urlObj.hostname,
                path: urlObj.pathname,
                method: "PUT",
                headers: { "Authorization": `Key ${gen.api_key}` },
            };
            const cancelReq = mod.request(options, (cancelRes) => {
                let body = "";
                cancelRes.on("data", (chunk) => body += chunk);
                cancelRes.on("end", () => resolve(body));
            });
            cancelReq.on("error", reject);
            cancelReq.end();
        });

        saveStatus("cancelled");
        activeGens.delete(req.params.requestId);
        console.log(`[cancel] Cancelled request: ${req.params.requestId}`);
        return res.json({ status: "cancelled" });

    } catch (err) {
        console.error("[cancel] Error:", err.message);
        activeGens.delete(req.params.requestId);
        return res.status(500).json({ error: err.message });
    }
});

// ── DELETE /images/:filename — delete an image or status from disk ──
app.delete("/images/:filename", (req, res) => {
    try {
        const filename = path.basename(req.params.filename); // prevent path traversal
        const filepath = path.join(GENERATED_DIR, filename);

        if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
            console.log(`  [delete] Removed: ${filename}`);
        }

        // Also remove companion .meta.json if it exists
        const metaFile = path.join(GENERATED_DIR, filename.replace(/\.[^.]+$/, '.meta.json'));
        if (fs.existsSync(metaFile)) {
            fs.unlinkSync(metaFile);
            console.log(`  [delete] Removed meta: ${path.basename(metaFile)}`);
        }

        return res.json({ ok: true });
    } catch (err) {
        console.error("[delete] Error:", err.message);
        return res.status(500).json({ error: err.message });
    }
});

// ── Start server ──
app.listen(PORT, () => {
    console.log(`\n  🚀 Server running on http://localhost:${PORT}\n`);
    console.log(`  Open http://localhost:${PORT} in your browser to use the app.\n`);
});
