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

export const ServerController = (basePath: string | null) =>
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
      const params = route.routeConfig?.paramsSchema
        ? route.routeConfig.paramsSchema.parse(req.params)
        : {};
      const query = route.routeConfig?.querySchema
        ? route.routeConfig.querySchema.parse(req.query)
        : {};
      const body = route.routeConfig?.bodySchema
        ? route.routeConfig.bodySchema.parse(req.body)
        : {};

      const ctx: Context = {
        req,
        res,
        params,
        query,
        body,
      };

      const result = await route.methodFunction.call(instance, ctx);

      const response = route.routeConfig?.responseSchema
        ? route.routeConfig.responseSchema.parse(result)
        : result;

      if (response instanceof ApiResponse) {
        res.status(response.status).json(response);
      } else if (response !== undefined) {
        res.json(response);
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
