function updateSuperadministratorRoleHelp() {
  const select = document.querySelector('#managed-user-create [name="role"]');
  if (!select) return;
  select.disabled = false;
  const existing = managedUsers.find(user => user.role === 'Superadministrator');
  const canCreate = managedRoleTemplates.includes('Superadministrator');
  if (!canCreate) {
    const option = document.createElement('option');
    option.value = '';
    option.disabled = true;
    option.textContent = 'Superadministrator - restricted';
    select.append(option);
  }
  let note = document.getElementById('superadministrator-role-help');
  if (!note) {
    note = document.createElement('p');
    note.id = 'superadministrator-role-help';
    note.className = 'field-hint';
    select.closest('.field').append(note);
  }
  note.textContent = canCreate
    ? 'You may create a Superadministrator account. This role has full system authority.'
    : existing
      ? 'A Superadministrator account already exists. Only a signed-in Superadministrator can create another; the account is listed below.'
      : 'Your account is not permitted to create a Superadministrator.';
}
