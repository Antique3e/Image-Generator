const finalData = {
    "delayTime": 136,
    "executionTime": 29124,
    "id": "14c0a26e-f116-4aa2-9bef-f061e3ef6197-e2",
    "output": {
        "cost": 0.14,
        "result": "https://image.runpod.ai/nano-banana-pro-edit/6d695f6d43344a029fd2870aba9ca4c7/result.png"
    },
    "status": "COMPLETED",
    "workerId": "k2dpto2i8fj0vs"
};

let runpodImageUrls = [];

if (typeof finalData.output === "string" && finalData.output.startsWith("http")) {
    runpodImageUrls.push(finalData.output);
} else if (finalData.output.result && typeof finalData.output.result === "string" && finalData.output.result.startsWith("http")) {
    runpodImageUrls.push(finalData.output.result); // This is the actual Runpod format based on the terminal test
} else if (Array.isArray(finalData.output)) {
    finalData.output.forEach(url => { if (typeof url === "string" && url.startsWith("http")) runpodImageUrls.push(url) });
} else if (finalData.output.images && Array.isArray(finalData.output.images)) {
    finalData.output.images.forEach(url => runpodImageUrls.push(url));
} else if (finalData.output.image_url) {
    runpodImageUrls.push(finalData.output.image_url);
} else {
    console.error("Failed to parse");
}

console.log("EXTRACTED URLS:", runpodImageUrls);
