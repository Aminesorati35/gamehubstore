export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Accept");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  try {
    const apiKey = process.env.OGADS_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "OGAds API key is missing",
      });
    }

    // Get the visitor's real IP from Vercel's forwarded header.
    const forwardedFor = req.headers["x-forwarded-for"];
    const forwardedIp = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : "";
    const socketIp = req.socket?.remoteAddress || "";
    const detectedIp = forwardedIp || socketIp;
    const isLocalIp =
      !detectedIp ||
      detectedIp === "::1" ||
      detectedIp === "127.0.0.1" ||
      detectedIp.startsWith("::ffff:127.") ||
      detectedIp.startsWith("10.") ||
      detectedIp.startsWith("192.168.") ||
      detectedIp.startsWith("172.");
    const ip = isLocalIp
      ? process.env.OGADS_TEST_IP || "1.1.1.1"
      : detectedIp;

    const userAgent = req.headers["user-agent"];
    const lang = req.headers["accept-language"] || "en-US";
    const site = req.headers.referer || "https://gamedrop.online";
    const affSub4 =
      req.query.aff_sub4 || req.query.gameId || "";
    const affSub5 =
      req.query.aff_sub5 || req.query.gameName || "";

    if (!ip || !userAgent) {
      return res.status(400).json({
        success: false,
        message: "Visitor information is missing",
      });
    }

    const params = new URLSearchParams({
      ip,
      user_agent: userAgent,
      lang,
      site,
      ctype: "1",
      max: "2",
      min: "2",
    });

    if (Array.isArray(affSub4)) {
      params.set("aff_sub4", affSub4[0] || "");
    } else if (affSub4) {
      params.set("aff_sub4", String(affSub4));
    }

    if (Array.isArray(affSub5)) {
      params.set("aff_sub5", affSub5[0] || "");
    } else if (affSub5) {
      params.set("aff_sub5", String(affSub5));
    }

    // Use the endpoint shown in your OGAds dashboard.
    const response = await fetch(
      `https://trckapp.org/api/v2?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OGAds API error:", data);

      return res.status(502).json({
        success: false,
        message: "OGAds could not return offers",
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error("OGAds server error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load OGAds offers",
    });
  }
}
