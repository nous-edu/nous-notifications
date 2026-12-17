import { loadConfig } from "./config/env.js";
import { buildContainer } from "./container.js";

const config = loadConfig();
const { app } = buildContainer(config);

app.listen(config.port, () => {
  console.info(`nous-notifications escuchando en el puerto ${config.port}`);
});
