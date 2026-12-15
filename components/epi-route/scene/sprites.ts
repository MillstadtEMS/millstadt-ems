import type { Ctx } from "./ink";
import type { View } from "./view";

/** How far a drawing reaches from its origin, in street units. */
export type Reach = { left: number; right: number; up: number; down: number };

type Sprite = { image: HTMLCanvasElement; x: number; y: number; width: number; height: number };

/**
 * Houses and trees never change, so each is drawn once at the size the screen needs and then copied.
 * That leaves the frame budget for the people, who are drawn fresh every frame.
 */
export class SpriteSheet {
  private readonly sprites = new Map<string, Sprite>();
  private readonly density: number;

  constructor(readonly view: View, pixelRatio: number) {
    this.density = view.scale * pixelRatio;
  }

  private current = -1;

  /** Keep only the active district, especially on phones with high pixel density. */
  district(level: number) {
    if (this.current === level) return;
    this.sprites.clear();
    this.current = level;
  }

  stamp(ctx: Ctx, key: string, x: number, y: number, reach: Reach, draw: (ctx: Ctx) => void) {
    let sprite = this.sprites.get(key);
    if (!sprite) {
      sprite = this.make(reach, draw);
      this.sprites.set(key, sprite);
    }
    ctx.drawImage(sprite.image, x + sprite.x, y + sprite.y, sprite.width, sprite.height);
  }

  private make(reach: Reach, draw: (ctx: Ctx) => void): Sprite {
    const width = reach.left + reach.right;
    const height = reach.up + reach.down;
    const density = Math.min(this.density, 960 / Math.max(width, height));
    const image = document.createElement("canvas");
    image.width = Math.max(1, Math.ceil(width * density));
    image.height = Math.max(1, Math.ceil(height * density));
    const ctx = image.getContext("2d");
    if (ctx) {
      ctx.scale(density, density);
      ctx.translate(reach.left, reach.up);
      draw(ctx);
    }
    return { image, x: -reach.left, y: -reach.up, width, height };
  }
}
