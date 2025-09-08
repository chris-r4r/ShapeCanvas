import { z } from "zod";

export const shapeSchema = z.object({
  id: z.string(),
  type: z.enum(['circle', 'rectangle', 'triangle']),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  color: z.string(),
  selected: z.boolean().default(false),
});

export const canvasStateSchema = z.object({
  zoom: z.number().default(1),
  gridEnabled: z.boolean().default(true),
  shapes: z.array(shapeSchema).default([]),
});

export type Shape = z.infer<typeof shapeSchema>;
export type CanvasState = z.infer<typeof canvasStateSchema>;

export const insertShapeSchema = shapeSchema.omit({ id: true });
export type InsertShape = z.infer<typeof insertShapeSchema>;
