import { z } from "zod";

export const shapeSchema = z.object({
  id: z.string(),
  type: z.enum(['circle', 'rectangle', 'triangle', 'bezier', 'text']),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  color: z.string(),
  selected: z.boolean().default(false),
  // Bezier curve properties
  controlPoints: z.array(z.object({
    x: z.number(),
    y: z.number()
  })).optional(),
  // Text properties
  text: z.string().optional(),
  fontSize: z.number().optional(),
  fontFamily: z.string().optional(),
  editing: z.boolean().optional(),
  cursorPosition: z.number().optional(),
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
