import { Get, Post } from "./decorators/route.decorator.js";
import {
  ServerController,
  type Context,
} from "./decorators/server-controller.decorator.js";
import { BaseServer } from "./server.js";
import { ApiResponse } from "./api-response.js";

class Server extends BaseServer {
  protected allowedOrigins: string[] = [];
  protected async preStart(): Promise<void> {}
}

const server = new Server();

@ServerController("test")
class Testandooo {
  @Get("test/:id")
  findOne({ params }: Context<{ id: string }>) {
    console.log("findOne", params);
    return ApiResponse.success("Item found", { id: params.id });
  }

  @Get("test")
  findAll() {
    console.log("findAll");
    return ApiResponse.success("All items", []);
  }

  @Post("test")
  create(ctx: Context) {
    console.log("create", ctx.body);
    return ApiResponse.created("Item created", ctx.body);
  }
}
