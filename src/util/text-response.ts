export const textResponse = (body: string, contentType: string) =>
  new Response(body, {
    headers: { "Content-Type": `${contentType}; charset=utf-8` },
  });
