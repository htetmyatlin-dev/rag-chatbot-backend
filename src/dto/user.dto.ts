import {User} from "../generated/prisma/client.js";

type UserDto = Record<'id' | 'username' | 'email', string>;

export const userDto = (user: User): UserDto => {
    return {
        id: user.id,
        username: user.username,
        email: user.email
    };
}