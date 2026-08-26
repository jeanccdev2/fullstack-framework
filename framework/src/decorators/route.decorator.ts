export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export const ROUTES = Symbol("routes");

export interface RouteMetadata {
  method: HttpMethod;
  path: string;
  methodName: string;
  methodFunction: Function;
}

function Route(method: HttpMethod, path: string) {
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

export const Get = (path = "/") => Route("GET", path);
export const Post = (path = "/") => Route("POST", path);
export const Put = (path = "/") => Route("PUT", path);
export const Patch = (path = "/") => Route("PATCH", path);
export const Delete = (path = "/") => Route("DELETE", path);
