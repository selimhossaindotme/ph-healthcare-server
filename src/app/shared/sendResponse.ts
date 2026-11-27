import { Response } from "express";

interface IResponseData <T> {
    httpCode: number;
    success: boolean;
    message: string;
    data?: T;
    meta?: Record<string, any>;
}

const sendResponse = <T>(res: Response, responseData: IResponseData<T>) => {
    const { httpCode, success, message, data, meta } = responseData;
    res.status(httpCode).json({
        success,
        message,
        data,
        meta
    })
}

export default sendResponse;