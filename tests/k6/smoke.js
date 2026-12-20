import http from "k6/http";
import { check } from "k6";

export const options = { vus: 1, duration: "10s" };

export default function smoke() {
  const res = http.get(`${__ENV.BASE_URL || "http://127.0.0.1:3000"}/api/health`);
  check(res, { "health 200": (r) => r.status === 200 });
}
