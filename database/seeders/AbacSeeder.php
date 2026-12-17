<?php

namespace Database\Seeders;

use App\Models\AbacPolicy;
use Illuminate\Database\Seeder;

class AbacSeeder extends Seeder
{
    public function run(): void
    {
        $policies = [
            ['name' => 'Owner Own-Record Policy', 'description' => 'Permit owners to view or update records they own.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fish Cage Owner'], 'actions' => ['view', 'update'], 'requires_ownership' => true]],
            ['name' => 'Owner Registration Policy', 'description' => 'Permit fish cage owners to submit and view their permitted registration pages.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fish Cage Owner'], 'actions' => ['create', 'view_registry', 'view_map']]],
            ['name' => 'Inspector Area Policy', 'description' => 'Permit inspectors to view or update records within assigned areas.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['view', 'update', 'verify'], 'requires_area_match' => true]],
            ['name' => 'Inspector Registration Page Policy', 'description' => 'Permit inspectors to view the registration and map pages within their scope.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['view_registry', 'view_map']]],
            ['name' => 'Officer Registration Policy', 'description' => 'Permit fisheries officers to manage registration and verification.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['view', 'create', 'update', 'approve', 'verify']]],
            ['name' => 'Officer Registration Page Policy', 'description' => 'Permit municipal fisheries officers to view the registration and map pages.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['view_registry', 'view_map']]],
            ['name' => 'Administrator Full Access Policy', 'description' => 'Permit administrators to manage the application and protected resources.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Administrator']]],
            ['name' => 'Officer Administrative View Policy', 'description' => 'Permit fisheries officers to view operational and reporting pages.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['view_dashboard', 'view_monitoring', 'view_inspections', 'view_reports', 'manage_fish_cages']]],
            ['name' => 'Inspector Operational View Policy', 'description' => 'Permit inspectors to view operational pages and inspections.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['view_dashboard', 'view_monitoring', 'view_inspections']]],
            ['name' => 'Inspector Report Policy', 'description' => 'Permit inspectors to view authorized reports.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['view_reports'], 'requires_area_match' => false]],
            ['name' => 'Officer Inspection Policy', 'description' => 'Permit fisheries officers to schedule and complete inspections.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['schedule_inspection', 'complete_inspection']]],
            ['name' => 'Inspector Completion Policy', 'description' => 'Permit inspectors to complete inspections assigned to them.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['complete_inspection'], 'requires_area_match' => true]],
            ['name' => 'Owner Dashboard Policy', 'description' => 'Permit fish cage owners to view their dashboard.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fish Cage Owner'], 'actions' => ['view_dashboard']]],
            ['name' => 'Owner Monitoring View Policy', 'description' => 'Permit owners to view their monitoring page.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fish Cage Owner'], 'actions' => ['view_monitoring']]],
            ['name' => 'Owner Monitoring Policy', 'description' => 'Permit owners to manage monitoring records for cages they own.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fish Cage Owner'], 'actions' => ['create_monitoring', 'update_monitoring'], 'requires_ownership' => true]],
            ['name' => 'Officer Owner Account Provisioning Policy', 'description' => 'Permit municipal fisheries officers to create fish cage owner accounts.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['view_owner_accounts', 'create_owner_account']]],
            ['name' => 'Officer Monitoring Policy', 'description' => 'Permit fisheries officers to manage monitoring records.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Municipal Fisheries Officer'], 'actions' => ['create_monitoring', 'update_monitoring']]],
            ['name' => 'Inspector Monitoring Policy', 'description' => 'Permit inspectors to manage monitoring records in assigned areas.', 'effect' => 'Permit', 'conditions' => ['roles' => ['Fisheries Inspector'], 'actions' => ['create_monitoring', 'update_monitoring'], 'requires_area_match' => true]],
            ['name' => 'Account Status Policy', 'description' => 'Disabled accounts are denied protected actions.', 'effect' => 'Deny', 'enabled' => false, 'conditions' => ['account_status' => 'Disabled']],
        ];

        foreach ($policies as $policy) {
            AbacPolicy::updateOrCreate(['name' => $policy['name']], $policy + ['enabled' => true]);
        }
    }
}
