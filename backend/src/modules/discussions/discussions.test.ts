// -----------------------------------------------------------------------------
// Discussion Repository Unit Tests
//
// Module: backend/src/modules/discussions
// Description: Unit-test suite for discussionsRepository. Covers CRUD and
// lookup operations against the discussions table using Vitest.
//
// Setup:
//  - beforeEach truncates related tables with RESTART IDENTITY CASCADE.
//  - seedDiscussion() creates a base discussion for reuse.
//
// Repository methods tested:
//  - insert(values)
//  - update(id, values)
//  - delete(id)
//  - getById(id)
//  - upsertById(values)
//
// Notes:
//  - Tests include happy paths, missing-id undefined returns, and
//   constraint failure branches.
// -----------------------------------------------------------------------------
