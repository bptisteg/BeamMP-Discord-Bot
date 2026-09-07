const roleMap = {
    role_1: '729012096192479273',
    role_2: '729024725153480725',
    role_3: '743106221757693962',
    role_4: '811704551530037268',
    role_5: '729012435163414570',
    role_6: '729012434635063347',
    role_7: '1401721431464874165'
};

const notificationRoles = [
    { id: roleMap.role_1, label: 'Events' },
    { id: roleMap.role_2, label: 'Miscellaneous' },
    { id: roleMap.role_3, label: 'Game Updates' },
    { id: roleMap.role_4, label: 'Giveaways' },
    { id: roleMap.role_5, label: 'Mod Updates' },
    { id: roleMap.role_6, label: 'Twitter' },
    { id: roleMap.role_7, label: 'Merch Store' }
];

module.exports = { roleMap, notificationRoles };
