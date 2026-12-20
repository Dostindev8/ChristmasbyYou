export type FlagName = "photos" | "anonymous" | "create_trees" | "wall" | "channel_whatsapp";

export type Flags = Record<FlagName, boolean>;

function envOn(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v === undefined || v === "") return fallback;
  return v === "on" || v === "true" || v === "1";
}

export function readFlags(): Flags {
  return {
    photos: envOn("FLAG_PHOTOS", false),
    anonymous: envOn("FLAG_ANONYMOUS", true),
    create_trees: envOn("FLAG_CREATE_TREES", true),
    wall: envOn("FLAG_WALL", false),
    channel_whatsapp: envOn("FLAG_CHANNEL_WHATSAPP", false),
  };
}
