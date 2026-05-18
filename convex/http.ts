import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { auth } from "./auth";

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({
  path: "/storage/:storageId",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const url = new URL(request.url);
    const storageId = url.pathname.split("/").pop();
    if (!storageId) {
      return new Response("Missing storageId", { status: 400 });
    }
    const storageUrl = await ctx.storage.getUrl(storageId as any);
    if (!storageUrl) {
      return new Response("File not found", { status: 404 });
    }
    return Response.redirect(storageUrl);
  }),
});

export default http;
