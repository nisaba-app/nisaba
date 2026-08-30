// -----------------------------------------------------------------------------
// User Repository Unit Tests
//
// Module: backend/src/modules/users
// Description: Unit-test suite for usersRepository. Covers user CRUD and
// email lookup operations against the auth layer using Vitest.
//
// Setup:
//  - beforeEach truncates related tables with RESTART IDENTITY CASCADE.
//  - seedUser() creates a base user for reuse.
//
// Repository methods tested:
//  - getById(id)
//  - create(user)
//  - update(id, values)
//  - delete(id)
//  - getByEmail(email)
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   constraint failure branches.
// -----------------------------------------------------------------------------
