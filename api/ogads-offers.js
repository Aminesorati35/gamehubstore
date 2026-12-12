export default async function handler(req, res) {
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
    error: "OGAds API key is missing"
  });
}

    if (!apiKey) {
      throw new Error("OGADS_API_KEY is missing");
    }

    // Get the visitor's real IP from Vercel's forwarded header.
    const forwardedFor = req.headers["x-forwarded-for"];
    const ip = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : req.socket?.remoteAddress;

    const userAgent = req.headers["user-agent"];
    const lang = req.headers["accept-language"] || "en-US";
    const site = req.headers.referer || "https://gamedrop.online";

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
