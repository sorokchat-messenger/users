import { CommandHandler, type ICommandHandler } from "@nestjs/cqrs";
import { DeleteUserCommand } from "./command.js";
import { Id, type IUserRepository, NotAdminException, USER_REPOSITORY_TOKEN, UserNotFoundException } from "../../../domain/index.js";
import { Inject, Logger } from "@nestjs/common";

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand, void> {
    private readonly logger = new Logger(DeleteUserCommand.name);

    public constructor(
        @Inject(USER_REPOSITORY_TOKEN)
        private readonly repository: IUserRepository
    ) { }

    public async execute(command: DeleteUserCommand): Promise<void> {
        const actorId = Id.restore(command.actorId);
        const userId = Id.restore(command.userId);
        if (!actorId.equal(userId)) {
            const actor = await this.repository.getById(actorId);
            if (actor === null) throw new UserNotFoundException();
            if (!actor.isAdmin) throw new NotAdminException();
        }
        const user = await this.repository.getById(userId);
        if (!user) throw new UserNotFoundException();
        await this.repository.save(user.delete());
        this.logger.log(`User with login "${user.login}" successfuly deleted`);
    }

}