import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createAdminUser,
  setAdminUserStatus,
  updateAdminUser,
  type AdminUser,
} from '../lib/api'
import { formatDate } from '../lib/utils'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { DataToolbar } from './ui/data-toolbar'
import { EmptyState } from './ui/empty-state'
import { Input } from './ui/input'
import { Pagination } from './ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table'
import { Alert } from './ui/alert'
import { confirmAction, includesText, pageCount, paginate } from '../lib/table'

const ETH_PHONE_REGEX = /^\+251[79]\d{8}$/

// ── Inline form for create / edit ─────────────────────────────────────────

function AdminUserForm({
  user,
  onClose,
}: {
  user?: AdminUser | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [firstName, setFirstName] = useState(user?.firstName ?? '')
  const [lastName, setLastName] = useState(user?.lastName ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '+251')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [created, setCreated] = useState<{ temporaryPassword: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async () => {
      if (!firstName.trim() || !lastName.trim()) {
        throw new Error('First and last name are required.')
      }
      if (!ETH_PHONE_REGEX.test(phone.trim())) {
        throw new Error('Use +251 followed by 9 digits starting with 7 or 9.')
      }
      if (!user && password.length < 8) {
        throw new Error('Temporary password must be at least 8 characters.')
      }
      if (user) {
        return updateAdminUser(user.id, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
        })
      }
      return createAdminUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
      })
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] })
      if (!user && 'temporaryPassword' in result) {
        setCreated({ temporaryPassword: (result as { temporaryPassword: string }).temporaryPassword })
      } else {
        onClose()
      }
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(message ?? 'Failed to save user')
    },
  })

  // After a successful create, show the temporary password before closing
  if (created) {
    return (
      <div className="admin-content-surface space-y-4 rounded-2xl p-5 sm:p-6">
        <h3 className="text-h3">Admin user created</h3>
        <p className="text-sm text-muted-foreground">
          Share this temporary password with the new admin. It will be required to set a permanent
          password on first login.
        </p>
        <div className="rounded-xl border border-border/70 bg-surface-variant/70 px-4 py-3">
          <p className="text-xs text-muted-foreground">Temporary password</p>
          <p className="mt-1 font-mono text-sm font-semibold">{created.temporaryPassword}</p>
        </div>
        <div className="flex justify-end">
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        mutation.mutate()
      }}
      className="admin-content-surface space-y-5 rounded-2xl p-5 sm:p-6"
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary">Access editor</p>
        <h3 className="mt-1 text-h3">
          {user ? 'Edit admin user' : 'Create admin user'}
        </h3>
      </div>
      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="admin-field-label mb-1.5 block">First name</label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Last name</label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">Phone</label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder="+251911..."
          />
        </div>
        <div>
          <label className="admin-field-label mb-1.5 block">
            Email <span className="text-muted-foreground">(optional)</span>
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {!user && (
          <div className="md:col-span-2">
            <label className="admin-field-label mb-1.5 block">Temporary password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Min 8 characters"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              The user will be required to change this on first login.
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving' : user ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  )
}

// ── Main table ────────────────────────────────────────────────────────────

function statusBadge(status: AdminUser['status']) {
  if (status === 'ACTIVE') return <Badge variant="success">ACTIVE</Badge>
  if (status === 'SUSPENDED') return <Badge variant="destructive">SUSPENDED</Badge>
  return <Badge variant="warning">{status}</Badge>
}

export function AdminUsersTable({ users }: { users: AdminUser[] }) {
  const queryClient = useQueryClient()
  const [editingUser, setEditingUser] = useState<AdminUser | null | undefined>(
    undefined,
  )
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AdminUser['status'] }) =>
      setAdminUserStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['adminUsers'] }),
  })

  const filtered = users.filter((user) => {
    const matchesStatus = status === 'ALL' || user.status === status
    const matchesSearch =
      includesText(`${user.firstName} ${user.lastName}`, search) ||
      includesText(user.phone, search) ||
      includesText(user.email, search)
    return matchesStatus && matchesSearch
  })
  const count = pageCount(filtered.length)
  const rows = paginate(filtered, Math.min(page, count - 1))

  return (
    <div className="space-y-4">
      {editingUser !== undefined && (
        <AdminUserForm
          user={editingUser}
          onClose={() => setEditingUser(undefined)}
        />
      )}

      <DataToolbar
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(0) }}
        searchPlaceholder="Search admin users"
        filter={status}
        onFilterChange={(value) => { setStatus(value); setPage(0) }}
        filterOptions={[
          { label: 'All statuses', value: 'ALL' },
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Inactive', value: 'INACTIVE' },
          { label: 'Suspended', value: 'SUSPENDED' },
        ]}
        action={<Button size="sm" onClick={() => setEditingUser(null)}>Add admin user</Button>}
      />

      {rows.length ? (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last login</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                {user.firstName} {user.lastName}
              </TableCell>
              <TableCell className="font-mono text-sm">{user.phone}</TableCell>
              <TableCell className="text-muted-foreground">
                {user.email ?? '—'}
              </TableCell>
              <TableCell>{statusBadge(user.status)}</TableCell>
              <TableCell>{formatDate(user.lastLogin)}</TableCell>
              <TableCell>{formatDate(user.createdAt)}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingUser(user)}
                >
                  Edit
                </Button>
                {user.status === 'ACTIVE' ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={statusMutation.isPending}
                    onClick={() => {
                      if (confirmAction(`Deactivate ${user.firstName} ${user.lastName}?`)) {
                        statusMutation.mutate({ id: user.id, status: 'INACTIVE' })
                      }
                    }}
                  >
                    Deactivate
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    disabled={statusMutation.isPending}
                    onClick={() => {
                      if (confirmAction(`Activate ${user.firstName} ${user.lastName}?`)) {
                        statusMutation.mutate({ id: user.id, status: 'ACTIVE' })
                      }
                    }}
                  >
                    Activate
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      ) : (
        <EmptyState title="No matching admin users" description="Adjust your search or status filter." />
      )}
      <Pagination page={Math.min(page, count - 1)} pageCount={count} total={filtered.length} onPageChange={setPage} />
    </div>
  )
}
