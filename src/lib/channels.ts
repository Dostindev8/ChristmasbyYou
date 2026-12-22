export type DeliveryPayload = {
  toE164: string;
  recipientName: string;
  senderLabel: string;
  openUrl: string;
  dateLabel: string;
};

export interface DeliveryChannel {
  id: "wame" | "whatsapp_cloud" | "link";
  prepare(payload: DeliveryPayload): { kind: "manual_wame" | "link"; href: string; prefilled: string };
}

export class WaMeManualChannel implements DeliveryChannel {
  id = "wame" as const;
  prepare(payload: DeliveryPayload) {
    const digits = payload.toE164.replace("+", "");
    const prefilled = `${payload.recipientName}, tienes un regalo navideño de ${payload.senderLabel}. Se abre el ${payload.dateLabel}. Ábrelo aquí: ${payload.openUrl} — ChristmasByou, hecho por Logic Code Spot. Si no deseas recibir mensajes, responde ALTO.`;
    const href = `https://wa.me/${digits}?text=${encodeURIComponent(prefilled)}`;
    return { kind: "manual_wame" as const, href, prefilled };
  }
}

export class LinkOnlyChannel implements DeliveryChannel {
  id = "link" as const;
  prepare(payload: DeliveryPayload) {
    const prefilled = `Tu carta de ChristmasByou: ${payload.openUrl}`;
    return { kind: "link" as const, href: payload.openUrl, prefilled };
  }
}

export class WhatsAppCloudApiChannel implements DeliveryChannel {
  id = "whatsapp_cloud" as const;
  prepare(payload: DeliveryPayload) {
    return new WaMeManualChannel().prepare(payload);
  }
}

export function activeChannel(): DeliveryChannel {
  const name = process.env.DELIVERY_CHANNEL ?? "wame";
  if (name === "whatsapp_cloud" && process.env.FLAG_CHANNEL_WHATSAPP === "on") {
    return new WhatsAppCloudApiChannel();
  }
  if (name === "link") return new LinkOnlyChannel();
  return new WaMeManualChannel();
}
