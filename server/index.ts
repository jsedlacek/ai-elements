import "dotenv/config";
import cors from "cors";
import express from "express";
import multer from "multer";
import { Storage } from "@google-cloud/storage";
import { randomUUID } from "node:crypto";
import { streamText, convertToModelMessages } from "ai";
import { createVertex } from "@ai-sdk/google-vertex";

const PORT = Number(process.env.PORT ?? 5175);
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT,
});

const bucketName = process.env.GCS_BUCKET;
if (!bucketName) {
  console.warn("GCS_BUCKET is not set. Uploads will fail.");
}

app.post("/api/upload", upload.array("files"), async (req, res) => {
  try {
    if (!bucketName) {
      return res.status(500).json({ error: "GCS_BUCKET is not configured" });
    }

    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files received" });
    }

    const bucket = storage.bucket(bucketName);

    const uploads = await Promise.all(
      files.map(async (file) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
        const destination = `uploads/${Date.now()}-${randomUUID()}-${safeName}`;
        const gcsFile = bucket.file(destination);

        await gcsFile.save(file.buffer, {
          contentType: file.mimetype,
          resumable: false,
          metadata: {
            cacheControl: "public, max-age=3600",
          },
        });

        let url: string;
        try {
          [url] = await gcsFile.getSignedUrl({
            action: "read",
            expires: Date.now() + 60 * 60 * 1000,
          });
        } catch (signError) {
          const publicBase =
            process.env.GCS_PUBLIC_BASE_URL ??
            `https://storage.googleapis.com/${bucketName}`;
          url = `${publicBase}/${destination}`;
          console.warn(
            "Signed URL failed; falling back to public URL. " +
              "Ensure the bucket/object is public or provide a service account key."
          );
          console.warn(signError);
        }

        return {
          filename: file.originalname,
          mediaType: file.mimetype,
          size: file.size,
          url,
        };
      })
    );

    return res.json({ files: uploads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to upload files" });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }

    const vertex = createVertex({
      project: process.env.GOOGLE_CLOUD_PROJECT,
      location: process.env.GOOGLE_VERTEX_LOCATION ?? "us-central1",
    });

    const modelMessages = await convertToModelMessages(messages);
    const result = await streamText({
      model: vertex("gemini-2.5-flash"),
      messages: modelMessages,
      experimental_download: async (requestedDownloads) => {
        return Promise.all(
          requestedDownloads.map(async ({ url }) => {
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error(
                `Failed to download file: ${response.status} ${response.statusText}`
              );
            }
            const data = new Uint8Array(await response.arrayBuffer());
            const mediaType =
              response.headers.get("content-type") ?? undefined;
            return { data, mediaType };
          })
        );
      },
    });

    result.pipeUIMessageStreamToResponse(res, { originalMessages: messages });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Chat request failed" });
  }
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
