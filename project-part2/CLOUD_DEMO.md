# Cloud demonstration deployment

The optional Docker deployment runs the real React, Express, and MongoDB application on a single cloud service. Without a configured external MONGODB_URI, MongoDB listens only on localhost and stores sample data on ephemeral instance storage. This is a functional demonstration, not durable database hosting. All users and records may be lost during redeployment or instance replacement. Do not enter sensitive or actual personal data.

For durable deployment, set a managed MongoDB URI in the hosting service's secret environment and keep JWT_SECRET and administrator credentials private. The ordinary non-Docker Atlas deployment remains supported.
