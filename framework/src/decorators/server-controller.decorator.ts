import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { ROUTES, type RouteMetadata } from "./route.decorator.js";
import { BaseServer } from "../server.js";
import { ApiResponse } from "../api-response.js";

export interface Context<
  P = Record<string, string>,
  Q = Record<string, string | string[]>,
  B = Record<string, string>,
> {
  req: Request;
  res: Response;
  params: P;
  query: Q;
  body: B;
}

export const ServerController = (basePath: string | null = null) =>
  function (target: Function, context: ClassDecoratorContext) {
    const controllerName = target.name;
    const controllerRoutes = context.metadata?.[ROUTES] as
      | RouteMetadata[]
      | undefined;

    function generateController(
      controllerName: string,
      controllerRoutes: RouteMetadata[],
    ) {
      const router = Router();
      const instance = new (target as new () => any)();

      for (const route of controllerRoutes) {
        const path = basePath ? `/${basePath}/${route.path}` : `/${route.path}`;
        defineRoute(router, controllerName, path, route, instance);
      }

      BaseServer.app.use(router);
    }

    if (controllerRoutes) {
      generateController(controllerName, controllerRoutes);
    }
  };

function defineRoute(
  router: Router,
  controllerName: string,
  path: string,
  route: RouteMetadata,
  instance: any,
) {
  const handler = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ctx: Context = {
        req,
        res,
        params: req.params as any,
        query: req.query as any,
        body: req.body,
      };

      const result = await route.methodFunction.call(instance, ctx);

      if (!res.headersSent) {
        if (result instanceof ApiResponse) {
          res.status(result.status).json(result);
        } else if (result !== undefined) {
          res.json(result);
        }
      }
    } catch (error) {
      next(error);
    }
  };

  const methodMap: Record<
    string,
    (path: string, ...handlers: any[]) => Router
  > = {
    GET: router.get.bind(router),
    POST: router.post.bind(router),
    PUT: router.put.bind(router),
    PATCH: router.patch.bind(router),
    DELETE: router.delete.bind(router),
  };

  const routeMethod = methodMap[route.method];
  if (routeMethod) {
    console.log(route.method, path, `${controllerName}.${route.methodName}`);
    routeMethod(path, handler);
  }
}
