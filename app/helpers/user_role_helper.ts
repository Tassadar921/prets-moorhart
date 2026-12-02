import UserRoleEnum from '#types/enum/user_role_enum';

export function isClientOrAuditor(role: string): boolean {
    return role === UserRoleEnum.CLIENT || role === UserRoleEnum.AUDITOR;
}
