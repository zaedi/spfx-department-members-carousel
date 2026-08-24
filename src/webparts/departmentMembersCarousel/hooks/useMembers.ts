import { useEffect, useState } from "react";

import { IMember } from "../interfaces/IMember";
import { MemberService } from "../services/MemberService";

export interface IUseMembersResult {
  members: IMember[];
  loading: boolean;
  error: string | undefined;
  refresh: () => Promise<void>;
}

export function useMembers(
  memberService: MemberService,
  department: string
): IUseMembersResult {

  const [members, setMembers] =
    useState<IMember[]>([]);

  const [loading, setLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | undefined>(undefined);

  const refresh = async (): Promise<void> => {

    const normalizedDepartment =
      department?.trim() || "";

    console.log(
      "[DepartmentMembersCarousel] refresh() department:",
      normalizedDepartment
    );

    if (!normalizedDepartment) {

      setMembers([]);
      setError(undefined);
      setLoading(false);

      return;
    }

    setLoading(true);
    setError(undefined);

    try {

      console.log(
        "[DepartmentMembersCarousel] Calling MemberService..."
      );

      const result =
        await memberService.getDepartmentMembers(
          normalizedDepartment
        );

      console.log(
        "[DepartmentMembersCarousel] MemberService returned:",
        result
      );

      console.log(
        "[DepartmentMembersCarousel] Member count:",
        result.length
      );

      setMembers(result);

    } catch (err) {

      console.error(
        "[DepartmentMembersCarousel] Member loading failed:",
        err
      );

      setMembers([]);

      setError(
        "Unable to load department members."
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    let cancelled = false;

    const load = async (): Promise<void> => {

      const normalizedDepartment =
        department?.trim() || "";

      console.log(
        "[DepartmentMembersCarousel] useEffect department:",
        normalizedDepartment
      );

      if (!normalizedDepartment) {

        setMembers([]);
        setError(undefined);
        setLoading(false);

        return;
      }

      setLoading(true);
      setError(undefined);

      try {

        console.log(
          "[DepartmentMembersCarousel] Calling MemberService..."
        );

        const result =
          await memberService.getDepartmentMembers(
            normalizedDepartment
          );

        console.log(
          "[DepartmentMembersCarousel] Graph/MemberService result:",
          result
        );

        console.log(
          "[DepartmentMembersCarousel] Member count:",
          result.length
        );

        if (!cancelled) {
          setMembers(result);
        }

      } catch (err) {

        console.error(
          "[DepartmentMembersCarousel] Failed to load department members:",
          err
        );

        if (!cancelled) {

          setMembers([]);

          setError(
            "Unable to load department members."
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load().catch((err: unknown) => {

      console.error(
        "[DepartmentMembersCarousel] Unexpected load error:",
        err
      );

    });

    return () => {
      cancelled = true;
    };

  }, [memberService, department]);

  return {
    members,
    loading,
    error,
    refresh
  };
}