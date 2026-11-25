"use client";

import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Pencil, X } from "lucide-react";
import { Button, ButtonIcon } from "@/components/common/button";
import { Form } from "@/components/common/form";
import { InputDate } from "@/components/common/input/input-date";
import { InputRegister } from "@/components/common/input/input-register";
import { SelectRegister } from "@/components/common/select/select-register";
import { useModal } from "@/providers/ModalProvider";
import { birthDateSchema } from "@/schemas/auth/user/birthDate";
import { adminDependentRelationshipSchema } from "@/schemas/admin/dependent";
import { updateDependentAdminAction } from "@/server/actions/admin/dependents/update";
import { maskCPF, unMaskCPF } from "@/utils/masks/maskCPF";
import { maskPhoneNumber, unMaskPhoneNumber } from "@/utils/masks/maskPhoneNumber";
import { isValidCPF } from "@/utils/validate/validateCPF";

const adminDependentEditFormSchema = z.object({
    name: z.string().trim().min(3, "Informe o nome completo.").max(150),
    cpf: z.string().refine(isValidCPF, "Informe um CPF válido."),
    birthDate: birthDateSchema,
    relationshipType: adminDependentRelationshipSchema,
    phoneNumber: z.string().refine((value) => /^\d{10,11}$/.test(value.replace(/\D/g, "")), "Informe um telefone com DDD."),
});

type AdminDependentEditFormValues = z.infer<typeof adminDependentEditFormSchema>;

export function EditAdminDependentModal({ dependent }: { dependent: AdminDependentItem }) {
    const { setClose } = useModal();
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: (values: AdminDependentEditFormValues) => updateDependentAdminAction(
            dependent.userId,
            dependent.id,
            {
                name: values.name,
                cpf: unMaskCPF(values.cpf),
                birthDate: values.birthDate,
                relationshipType: values.relationshipType,
                phoneNumber: unMaskPhoneNumber(values.phoneNumber),
            },
        ),
        onSuccess: () => {
            toast.success("Dependente atualizado com sucesso.");
            void queryClient.invalidateQueries({ queryKey: ["admin", "dependents"] });
            setClose();
        },
        onError: (error) => toast.error(error.message || "Não foi possível atualizar o dependente."),
    });

    const defaults: AdminDependentEditFormValues = {
        name: dependent.name,
        cpf: maskCPF(dependent.cpf),
        birthDate: dependent.birthDate,
        relationshipType: dependent.relationshipType,
        phoneNumber: dependent.phoneNumber ? maskPhoneNumber(dependent.phoneNumber) : "",
    };

    return <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-y-auto rounded-3xl bg-j-white shadow-2xl">
        <ButtonIcon type="button" onClick={setClose} disabled={mutation.isPending} aria-label="Fechar edição do dependente" className="absolute right-4 top-4 z-10 rounded-full bg-j-gray-100 p-2"><X size={21} aria-hidden="true" /></ButtonIcon>
        <header className="border-b border-j-gray-200 px-4 py-4 pr-16 sm:px-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-j-blue-800 sm:text-xl"><Pencil size={19} aria-hidden="true" />Editar dependente</h2>
            <p className="mt-1 text-xs leading-relaxed text-j-gray-500">Atualize os dados de {dependent.name}. O titular associado não será alterado.</p>
        </header>
        <Form<AdminDependentEditFormValues>
            schema={adminDependentEditFormSchema}
            onSubmit={(values) => mutation.mutateAsync(values)}
            onError={() => toast.error("Revise os campos destacados antes de salvar.")}
            formOptions={{ defaultValues: defaults }}
            className="items-stretch gap-4 px-4 py-5 sm:px-6"
        >
            <InputRegister name="name" label="Nome completo" required />
            <div className="grid gap-4 sm:grid-cols-2">
                <InputRegister name="cpf" label="CPF" mask={maskCPF} inputMode="numeric" required />
                <InputDate name="birthDate" label="Data de nascimento" required />
                <SelectRegister name="relationshipType" label="Parentesco" required>
                    <option value="" disabled hidden>Selecione</option>
                    <option value="CHILD">Filho(a)</option>
                    <option value="SPOUSE">Cônjuge</option>
                    <option value="PARENT">Pai/Mãe</option>
                    <option value="SIBLING">Irmão/Irmã</option>
                    <option value="GUEST">Convidado(a)</option>
                    <option value="OTHER">Outro</option>
                </SelectRegister>
                <InputRegister name="phoneNumber" label="Telefone" mask={maskPhoneNumber} inputMode="tel" required />
            </div>
            <Button type="submit" disabled={mutation.isPending} aria-busy={mutation.isPending} className="w-full">
                {mutation.isPending ? "Salvando..." : "Salvar alterações"}
            </Button>
        </Form>
    </div>;
}
