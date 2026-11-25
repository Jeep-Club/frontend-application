'use server';

import actionFetchWrapper from "@/services/fetchWrapper/actionFetchWrapper";
import { adminDependentItemSchema, adminDependentUpdateSchema } from "@/schemas/admin/dependent";
import { ActionError } from "@/utils/http/ActionError";
import { HttpAPIRoutes } from "@/utils/http/api";
import { haveActionPermission } from "@/utils/permission/actionPermissions";
import { z } from "zod";

export async function updateDependentAdminAction(
    userId: number,
    id: number,
    input: AdminDependentUpdateRequest,
): Promise<AdminDependentItem> {
    if (!(await haveActionPermission("DEPENDENTS", "DEPENDENT_UPDATE"))) {
        throw new ActionError("Acesso não permitido para editar dependentes.");
    }

    z.number().int().positive().parse(userId);
    z.number().int().positive().parse(id);
    const data = adminDependentUpdateSchema.parse(input);
    const response = await actionFetchWrapper<AdminDependentItem>({
        url: `${HttpAPIRoutes.ADMIN_DEPENDENTS.replace("{id}", String(userId))}/${id}`,
        method: "PUT",
        body: JSON.stringify(data),
        schema: adminDependentItemSchema,
    });
    return response.data;
}
