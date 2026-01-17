export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  const siteUrl = process.env.SITE_URL || "https://auraclothing.com";
  if (!accessToken) {
    res.status(500).json({ error: "Missing MP_ACCESS_TOKEN" });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const items = (body.items || []).map((item) => ({
      title: item.name,
      quantity: item.qty,
      unit_price: item.price,
      currency_id: "ARS",
    }));

    const preference = {
      items,
      payer: {
        name: body.customer?.name || "",
        email: body.customer?.email || "",
        phone: {
          number: body.customer?.phone || "",
        },
        address: {
          street_name: body.customer?.address || "",
          zip_code: body.customer?.postalCode || "",
        },
      },
      back_urls: {
        success: `${siteUrl}/?status=success`,
        pending: `${siteUrl}/?status=pending`,
        failure: `${siteUrl}/?status=failure`,
      },
      auto_return: "approved",
      statement_descriptor: "AURA CLOTHING",
    };

    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preference),
    });

    const data = await response.json();
    if (!response.ok) {
      res.status(500).json({ error: data });
      return;
    }

    res.status(200).json({ init_point: data.init_point });
  } catch (error) {
    res.status(500).json({ error: "Checkout error" });
  }
}
