import BaseRepository from '#repositories/base/base_repository';
import User from '#models/user';
import UserRoleEnum from '#types/enum/user_role_enum';
import type OrganizationRoleEnum from '#types/enum/organization_role_enum';

export default class UserRepository extends BaseRepository<typeof User> {
    constructor() {
        super(User);
    }

    public async paginate(params: { page: number; perPage: number; sort: string; dir: 'asc' | 'desc'; search?: string; role?: UserRoleEnum; enabled?: string }) {
        const { page, perPage, sort, dir, search, role, enabled } = params;
        const allowedSorts: Record<string, string> = {
            username: 'username',
            createdAt: 'created_at',
            lastActivity: 'last_activity',
        };
        const sortColumn = allowedSorts[sort] ?? 'created_at';

        const q = User.query().orderBy(sortColumn, dir);
        if (search) {
            q.whereILike('username', `%${search}%`);
        }
        if (role) {
            q.where('role', role);
        }
        if (enabled === 'true' || enabled === 'false') {
            q.where('enabled', enabled === 'true');
        }
        return q.paginate(page, perPage);
    }

    public async findOrFail(id: string): Promise<User> {
        return User.findOrFail(id);
    }

    public async findByDiscordId(discordId: string): Promise<User | null> {
        return User.findBy('discordId', discordId);
    }

    public async create(data: { discordId: string; username: string; role: UserRoleEnum; organizationId?: string | null; organizationRole?: OrganizationRoleEnum | null }): Promise<User> {
        return User.create({
            discordId: data.discordId,
            username: data.username,
            role: data.role,
            enabled: true,
            organizationId: data.organizationId ?? null,
            organizationRole: data.organizationRole ?? null,
        });
    }

    public async update(id: string, data: { username: string; role: UserRoleEnum; enabled: boolean }): Promise<User> {
        const user = await User.findOrFail(id);
        user.username = data.username;
        user.role = data.role;
        user.enabled = data.enabled;
        await user.save();
        return user;
    }

    public async findMembersForOrganization(organizationId: string): Promise<User[]> {
        return User.query().where('organizationId', organizationId).orderBy('organizationRole', 'asc').orderBy('username', 'asc');
    }

    /**
     * Independent clients or auditors: not owners, and not already tied to an organization.
     */
    public async findEligibleIndependentClients(): Promise<User[]> {
        return User.query().whereIn('role', [UserRoleEnum.CLIENT, UserRoleEnum.AUDITOR]).whereNull('organizationId').orderBy('username', 'asc');
    }

    /** Individuals a loan can be granted to: every client, with their organization. */
    public async findBorrowers(): Promise<User[]> {
        return User.query().where('role', UserRoleEnum.CLIENT).preload('organization').orderBy('username', 'asc');
    }

    public async attachToOrganization(id: string, organizationId: string, organizationRole: OrganizationRoleEnum): Promise<void> {
        await User.query().where('id', id).update({ organizationId, organizationRole });
    }

    public async removeFromOrganization(id: string): Promise<void> {
        const user = await User.findOrFail(id);
        user.organizationId = null;
        user.organizationRole = null;
        await user.save();
    }

    public async updateOrganizationRole(id: string, organizationRole: OrganizationRoleEnum): Promise<void> {
        const user = await User.findOrFail(id);
        user.organizationRole = organizationRole;
        await user.save();
    }

    public async delete(id: string): Promise<void> {
        const user = await User.findOrFail(id);
        await user.delete();
    }
}
