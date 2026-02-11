import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import type { FileUIPart, UIMessage } from "ai";

import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/components/ai-elements/prompt-input";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ImageIcon } from "lucide-react";
import { useCallback, useMemo } from "react";

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments();

  const handleRemove = useCallback(
    (id: string) => {
      attachments.remove(id);
    },
    [attachments],
  );

  if (attachments.files.length === 0) {
    return null;
  }

  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <Attachment
          data={attachment}
          key={attachment.id}
          onRemove={() => handleRemove(attachment.id)}
        >
          <AttachmentPreview />
          <AttachmentInfo />
          <AttachmentRemove />
        </Attachment>
      ))}
    </Attachments>
  );
};

const extractText = (message: UIMessage) =>
  message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

const extractFiles = (message: UIMessage) =>
  message.parts.filter((part) => part.type === "file");

const blobUrlToFile = async (file: FileUIPart) => {
  if (!file.url) {
    return null;
  }
  const response = await fetch(file.url);
  const blob = await response.blob();
  return new File([blob], file.filename ?? "upload", {
    type: file.mediaType ?? blob.type,
  });
};

export default function App() {
  const { messages, status, stop, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      const hasText = Boolean(message.text?.trim());
      const hasFiles = message.files.length > 0;

      if (!hasText && !hasFiles) {
        return;
      }

      let uploadedFiles: FileUIPart[] = message.files.map((file) => ({
        type: "file",
        filename: file.filename,
        mediaType: file.mediaType,
        url: file.url,
      }));

      console.log(uploadedFiles);

      if (hasFiles) {
        const formData = new FormData();
        const resolved = await Promise.all(
          message.files.map(async (file) => {
            const resolvedFile = await blobUrlToFile(file);
            return resolvedFile;
          }),
        );

        resolved
          .filter((file): file is File => Boolean(file))
          .forEach((file) => formData.append("files", file));

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Upload failed");
        }

        const data = await uploadResponse.json();
        uploadedFiles = (data.files ?? []).map((file: FileUIPart) => ({
          type: "file",
          filename: file.filename,
          mediaType: file.mediaType,
          url: file.url,
        }));
      }

      await sendMessage({
        text: message.text,
        files: uploadedFiles,
      });
    },
    [sendMessage],
  );

  const renderedMessages = useMemo(
    () =>
      messages.map((message) => {
        const text = extractText(message);
        const files = extractFiles(message).map((file, index) => ({
          ...file,
          id: `${message.id}-file-${index}`,
        }));

        return (
          <Message from={message.role} key={message.id}>
            <MessageContent>
              {text && <MessageResponse>{text}</MessageResponse>}
              {files.length > 0 && (
                <Attachments variant="list">
                  {files.map((file) => (
                    <Attachment data={file} key={file.id}>
                      <AttachmentPreview fallbackIcon={<ImageIcon />} />
                      <AttachmentInfo showMediaType />
                    </Attachment>
                  ))}
                </Attachments>
              )}
            </MessageContent>
          </Message>
        );
      }),
    [messages],
  );

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-white via-slate-50 to-slate-100">
      <header className="border-b bg-white/80 px-6 py-5 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              AI Elements + Gemini
            </p>
            <h1 className="text-2xl font-semibold">File-aware assistant</h1>
          </div>
          <div className="rounded-full border bg-white px-3 py-1 text-xs text-muted-foreground">
            {status === "ready" ? "Ready" : status}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6">
        <Conversation className="flex-1 rounded-3xl border bg-white/70 shadow-sm backdrop-blur">
          <ConversationContent>
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
                <div className="rounded-full border bg-white px-3 py-1">
                  Start a chat
                </div>
                <p>
                  Upload files and ask Gemini to summarize or answer questions.
                </p>
              </div>
            ) : (
              renderedMessages
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="mt-6">
          <PromptInput
            globalDrop
            maxFileSize={20 * 1024 * 1024}
            maxFiles={5}
            multiple
            onSubmit={handleSubmit}
          >
            <PromptInputHeader>
              <PromptInputAttachmentsDisplay />
            </PromptInputHeader>
            <PromptInputBody>
              <PromptInputTextarea placeholder="Ask about your files or paste a link..." />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger />
                  <PromptInputActionMenuContent>
                    <PromptInputActionAddAttachments />
                  </PromptInputActionMenuContent>
                </PromptInputActionMenu>
              </PromptInputTools>
              <PromptInputSubmit onStop={stop} status={status} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </main>
    </div>
  );
}
