import { QueryHandler, type IQueryHandler } from "@nestjs/cqrs";
import { GetUserByIdQuery } from "./query.js";
import { type UserDetails } from "../../contracts/index.js";
import { Inject, Logger } from "@nestjs/common";
import { type IUserReadRepository, USER_READ_REPOSITORY_TOKEN } from "../../ports/index.js";

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery, UserDetails | null> {
    private readonly logger = new Logger(GetUserByIdQuery.name);

    public constructor(
        @Inject(USER_READ_REPOSITORY_TOKEN)
        private readonly repository: IUserReadRepository
    ) { }

    public async execute(query: GetUserByIdQuery): Promise<UserDetails | null> {
        const user = await this.repository.getById(query.id);
        if (user === null) this.logger.log(`User with id "${query.id}" not found`);
        else this.logger.log(`User with id "${user.id}" successfully found`);
        return user;
    }
}