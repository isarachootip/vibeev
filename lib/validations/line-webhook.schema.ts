import { z } from "zod";

export const LineWebhookSourceSchema = z.object({
  type: z.string(),
  userId: z.string().min(1).optional(),
  groupId: z.string().min(1).optional(),
  roomId: z.string().min(1).optional(),
});

export const LineWebhookMessageSchema = z.object({
  id: z.string(),
  type: z.string(),
  text: z.string().optional(),
});

export const LineWebhookEventSchema = z.object({
  type: z.string(),
  replyToken: z.string().optional(),
  source: LineWebhookSourceSchema.optional(),
  message: LineWebhookMessageSchema.optional(),
  timestamp: z.number().optional(),
});

export const LineWebhookPayloadSchema = z.object({
  destination: z.string().optional(),
  events: z.array(LineWebhookEventSchema),
});

export type LineWebhookEvent = z.infer<typeof LineWebhookEventSchema>;
export type LineWebhookPayload = z.infer<typeof LineWebhookPayloadSchema>;
