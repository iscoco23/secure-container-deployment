import { createApp } from "./app.js";
import { env } from "./config/env.js";

createApp().listen(env.port, "0.0.0.0", () => {
  console.log(`listening on ${env.port}`);
});
