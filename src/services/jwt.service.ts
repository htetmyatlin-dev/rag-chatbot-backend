import jwt, {JwtPayload} from 'jsonwebtoken';

export const generateJwtToken = (userId: string): string => {
    return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: "1d" });
}

export const verifyJwtToken = (token: string): any => {
    return jwt.verify(token, process.env.JWT_SECRET!);
}