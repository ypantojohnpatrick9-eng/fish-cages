I want you to modify and improve my existing Fish Cage Management System based on the project files currently open in VS Code.

IMPORTANT: Work directly with my existing project. Do not create a new project, replace the Laravel structure, or rebuild the system from scratch.

### 1. Remove the Machine Learning (ML) Detection Feature

Completely remove the ML Fish Cage Detection feature from the system.

Remove the following:
- ML Detection page and its related components.
- ML Detection navigation menu.
- ML Detection route.
- Image upload and simulated detection functionality.
- Detection-related reports and references.
- Any unnecessary ML-related files, imports, icons, and dependencies that are no longer needed.

Do not remove the Fish Cage Map, Fish Cage Registry, Cage Monitoring, Inspection Management, Dashboard, User Management, Reports, or ABAC features.

Make sure there are no broken links, missing components, or navigation errors after removing ML Detection.

### 2. Improve the Existing ABAC Functionality

Improve the current Attribute-Based Access Control (ABAC) feature.

The existing project already has an ABAC Policies and Evaluation page with these attributes:
- Subject Role
- Action
- Resource Ownership
- Account Status
- Assigned Inspection Area

Preserve these existing concepts but make ABAC functional and enforce its decisions on the Laravel backend, not just on the frontend.

Use the following user roles:

1. Administrator
   - Full system access.
   - Can manage users, permissions, policies, and system settings.

2. Municipal Fisheries Officer
   - Can manage fish cage registrations.
   - Can review and verify submitted records.
   - Can approve or reject registrations.
   - Cannot delete important records without proper authorization.

3. Fisheries Inspector
   - Can view and update records within their assigned inspection areas.
   - Can submit inspection findings and recommendations.
   - Cannot access records outside their assigned areas.
   - Cannot approve registrations unless explicitly authorized.

4. Fish Cage Owner
   - Can view their own fish cage records.
   - Can submit registration information.
   - Can request corrections to their own records.
   - Cannot modify another owner's information.
   - Cannot access administrative functions.

### 3. Apply ABAC Using Different Attributes

The system must evaluate access based on:

- User attributes: role, department, account status, and assigned area.
- Resource attributes: fish cage owner, barangay, location, and current status.
- Action attributes: view, create, update, delete, approve, and verify.
- Environment attributes: active session and other relevant security conditions.

The system should evaluate these attributes before allowing a user to perform an action.

Examples:
- An owner can view their own fish cage record but cannot edit another owner's record.
- An inspector can update an inspection record only if the fish cage is within their assigned area.
- A fisheries officer can approve a registration but cannot access administrator-only settings.
- A disabled account must not be allowed to perform protected actions.
- An unauthorized action must be rejected by the Laravel backend even if the user manually changes the frontend.

### 4. Create a Functional ABAC Policy Management Page

Improve the existing ABAC Policies page.

Allow authorized administrators to:
- View existing access policies.
- Create new policies.
- Edit policies.
- Enable or disable policies.
- View the conditions required for access.
- Test access decisions using sample users, actions, and fish cage records.

Display the decision as:
- PERMIT – access is allowed.
- DENY – access is rejected.

Show a simple explanation of why access was permitted or denied.

### 5. Improve User Attribute Management

Improve the existing User Management page.

Allow authorized administrators to manage:
- User accounts.
- Assigned roles.
- Department.
- Position.
- Assigned barangay or inspection area.
- Account status.

Ensure that changes to user attributes affect ABAC authorization.

### 6. Add ABAC Access Logs

Record important access-control activities, including:
- User who attempted the action.
- Action performed.
- Target fish cage record.
- Date and time.
- Access decision (PERMIT or DENY).
- Reason for the decision.

Only authorized users should be able to view access logs.

### 7. Important Technical Requirements

- Follow the existing Laravel, React, TypeScript, and Inertia.js structure.
- Use Laravel middleware, policies, gates, or a dedicated authorization service where appropriate.
- Enforce all important permissions on the server side.
- Do not rely on frontend conditions as the actual security mechanism.
- Use database migrations for new tables or columns.
- Do not hardcode user permissions or rely on temporary frontend arrays.
- Validate all requests on the backend.
- Protect sensitive operations against unauthorized requests.
- Preserve the existing UI design, colors, layout, and navigation style.
- Make sure existing features continue working.
- Avoid unnecessary changes to unrelated files.

### 8. Final Verification

After making the modifications:
1. Check all routes and navigation links.
2. Check that ML Detection has been completely removed.
3. Test each user role.
4. Test access to records belonging to other owners.
5. Test inspector access to records outside assigned areas.
6. Test disabled user accounts.
7. Test unauthorized create, update, delete, approve, and verify actions.
8. Confirm that access logs record both permitted and denied attempts.
9. Run the necessary Laravel and frontend tests.

Before modifying important files, explain which files need to be changed and why.

Make the changes carefully and incrementally. Do not destroy or overwrite working parts of my existing system.