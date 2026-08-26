import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiResponse } from "./api-response.js";

export abstract class BaseServer {
  public static readonly app = express();
  protected port: number = 3000;
  protected abstract allowedOrigins: string[];

  constructor() {
    this.startServer();
  }

  private async startServer() {
    this.defineCors();
    this.baseMiddlewares();
    await this.preStart();
    this.start();
  }

  protected baseMiddlewares() {
    BaseServer.app.use(express.json());
    BaseServer.app.use(express.urlencoded({ extended: true }));
    BaseServer.app.use(cookieParser());
  }

  protected defineCors(options?: cors.CorsOptions) {
    BaseServer.app.use(
      cors(
        options || {
          methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
          origin: this.allowedOrigins,
          credentials: true,
        },
      ),
    );
  }

  protected defineErrorHandler() {
    BaseServer.app.use(
      (
        err: ApiResponse | Error | any,
        req: Request,
        res: Response,
        next: NextFunction,
      ) => {
        let apiResponse: ApiResponse;
        if (err instanceof ApiResponse) {
          apiResponse = err;
        } else if (err instanceof Error) {
          apiResponse = ApiResponse.internalServerError("Unknown error", err);
        } else {
          apiResponse = ApiResponse.error(
            err?.status || 500,
            err?.message || "Unknown error",
            err,
          );
        }

        return res.status(apiResponse.status).json(apiResponse);
      },
    );
  }

  protected abstract preStart(): Promise<void>;

  protected start() {
    BaseServer.app.listen(this.port, () => {
      console.log(`Server started on port ${this.port}`);
    });
  }
}
