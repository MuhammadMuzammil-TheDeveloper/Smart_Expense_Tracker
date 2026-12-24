import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import FormField from '../../../components/FormField.jsx';
import Pagination from '../../../components/Pagination.jsx';
import SelectField from '../../../components/SelectField.jsx';
import Toast from '../../../components/Toast.jsx';
import { useDebouncedInput } from '../../../hooks/useDebouncedInput.js';
import { useAuth } from '../../auth/hooks/useAuth.js';
import LoadState from '../components/LoadState.jsx';
import UserActionDialog from '../components/UserActionDialog.jsx';
import UserRow from '../components/UserRow.jsx';
import { useAdminData } from '../hooks/useAdminData.js';
import { fetchUsers } from '../services/adminService.js';

const roleOptions = [
  { value: '', label: 'All roles' },
  { value: 'USER', label: 'Users' },
  { value: 'ADMIN', label: 'Admins' },
];
const statusOptions = [
  { value: '', label: 'All accounts' },
  { value: 'active', label: 'Not blocked' },
  { value: 'blocked', label: 'Blocked' },
];

const UsersPage = () => {
  const { user: currentUser } = useAuth();
  // The filters are part of the address, so they survive a refresh.
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState('');
  // null, or { action, user }
  const [dialog, setDialog] = useState(null);
  const dismissToast = useCallback(() => setToast(''), []);

  const query = searchParams.toString();
  const load = useCallback(
    () => fetchUsers(Object.fromEntries(new URLSearchParams(query))),
    [query]
  );
  const { data, error, isLoading, reload } = useAdminData(load);

  // Every change of a filter starts again at the first page.
  const changeFilters = useCallback(
    (changes) =>
      setSearchParams(
        (current) => {
          const next = { ...Object.fromEntries(current), page: '', ...changes };
          return Object.entries(next).filter(([, value]) => value);
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const get = (name) => searchParams.get(name) ?? '';
  const searchInput = useDebouncedInput(get('search'), (search) => changeFilters({ search }));

  const { page, totalPages, total } = data?.pagination ?? {};
  useEffect(() => {
    // The last user of the last page can leave the filter, for example after "Unblock".
    if (!isLoading && totalPages > 0 && page > totalPages) {
      changeFilters({ page: String(totalPages) });
    }
  }, [isLoading, page, totalPages, changeFilters]);

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <FormField
          label="Search"
          type="search"
          placeholder="Name or email"
          maxLength={100}
          required={false}
          {...searchInput}
        />
        <SelectField
          label="Role"
          options={roleOptions}
          value={get('role')}
          onChange={(event) => changeFilters({ role: event.target.value })}
        />
        <SelectField
          label="Status"
          options={statusOptions}
          value={get('status')}
          onChange={(event) => changeFilters({ status: event.target.value })}
        />
      </div>

      {!data || error ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <div aria-busy={isLoading} className={`mt-8 ${isLoading ? 'opacity-60' : ''}`}>
          <p role="status" className="text-muted">
            {total === 1 ? '1 user' : `${total} users`}
          </p>
          {total === 0 ? (
            <p className="mt-4 rounded-xl border-2 border-dashed border-line px-5 py-8 text-muted">
              No user matches these filters.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-2xl bg-surface px-5 shadow-card sm:px-7">
              {data.users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  isSelf={user.id === currentUser.id}
                  onChange={(action) => setDialog({ action, user })}
                />
              ))}
            </ul>
          )}
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(next) => {
              changeFilters({ page: String(next) });
              window.scrollTo(0, 0);
            }}
          />
        </div>
      )}

      <Toast message={toast} onDismiss={dismissToast} />
      {dialog && (
        <UserActionDialog
          {...dialog}
          onClose={() => setDialog(null)}
          onDone={(message) => {
            setDialog(null);
            setToast(message);
            reload();
          }}
        />
      )}
    </>
  );
};

export default UsersPage;
