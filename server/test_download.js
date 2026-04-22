const https = require("https");
const http = require("http");
const fs = require("fs");

function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        const mod = url.startsWith("https") ? https : http;
        const file = fs.createWriteStream(filepath);
        mod.get(url, (res) => {
            console.log("Download STATUS:", res.statusCode);
            res.pipe(file);
            file.on("finish", () => { file.close(); resolve(filepath); });
        }).on("error", (err) => { fs.unlink(filepath, () => { }); reject(err); });
    });
}

downloadImage("https://image.runpod.ai/nano-banana-pro-edit/6d695f6d43344a029fd2870aba9ca4c7/result.png", "test_dl.png")
    .then(() => console.log("Success!"))
    .catch(e => console.error("Error:", e));
