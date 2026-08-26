import type { ZodSchema } from "zod/v3";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export const ROUTES = Symbol("routes");

export interface RouteMetadata {
  method: HttpMethod;
  path: string;
  methodName: string;
  methodFunction: Function;
  routeConfig?: RouteConfig;
}

export type RouteConfig = {
  paramsSchema?: ZodSchema;
  querySchema?: ZodSchema;
  bodySchema?: ZodSchema;
  responseSchema?: ZodSchema;
};

function Route(method: HttpMethod, path: string, config?: RouteConfig) {
  return function <This, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Return,
    context: ClassMethodDecoratorContext<
      This,
      (this: This, ...args: Args) => Return
    >,
  ) {
    const metadata = context.metadata;

    if (!metadata) {
      throw new Error("Decorator metadata is not available.");
    }

    let routes = metadata[ROUTES] as RouteMetadata[] | undefined;

    if (!routes) {
      routes = [];
      metadata[ROUTES] = routes;
    }

    routes.push({
      method,
      path,
      methodName: context.name.toString(),
      methodFunction: target,
    });

    return target;
  };
}

export const Get = (path: string, config?: RouteConfig) =>
  Route("GET", path, config);
export const Post = (path: string, config?: RouteConfig) =>
  Route("POST", path, config);
export const Put = (path: string, config?: RouteConfig) =>
  Route("PUT", path, config);
export const Patch = (path: string, config?: RouteConfig) =>
  Route("PATCH", path, config);
export const Delete = (path: string, config?: RouteConfig) =>
  Route("DELETE", path, config);
