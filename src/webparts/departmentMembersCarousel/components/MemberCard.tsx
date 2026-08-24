import * as React from "react";
import { useEffect, useState } from "react";

import { IMember } from "../interfaces/IMember";
import { MemberService } from "../services/MemberService";

import styles from "./DepartmentMembersCarousel.module.scss";

export interface IMemberCardProps {
  member: IMember;
  memberService: MemberService;
}

const MemberCard: React.FC<IMemberCardProps> = ({
  member,
  memberService
}) => {

  const [photoUrl, setPhotoUrl] =
    useState<string | undefined>(undefined);

  const [photoLoading, setPhotoLoading] =
    useState<boolean>(true);

  useEffect(() => {

    let cancelled = false;
    let objectUrl: string | undefined;

    const loadPhoto = async (): Promise<void> => {

      if (!member.id) {
        setPhotoLoading(false);
        return;
      }

      try {

        const url =
          await memberService.getUserPhoto(member.id);

        if (!cancelled) {

          objectUrl = url;

          setPhotoUrl(url);
        }

      } catch (error) {

        console.warn(
          `Unable to load profile photo for ${member.displayName}`,
          error
        );

      } finally {

        if (!cancelled) {
          setPhotoLoading(false);
        }
      }
    };

    loadPhoto().catch(() => {
      // Error is handled inside loadPhoto().
    });

    return () => {

      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

    };

  }, [member.id, member.displayName, memberService]);

  const initials =
    member.initials ||
    getInitials(member.displayName);

  return (
    <div
      className={styles.memberCard}
      title={member.displayName}
    >

      <div className={styles.memberPhotoWrapper}>

        {!photoLoading && photoUrl ? (

          <img
            className={styles.memberPhoto}
            src={photoUrl}
            alt={`${member.displayName} profile`}
          />

        ) : (

          <div
            className={styles.memberInitials}
            aria-label={`${member.displayName} initials`}
          >
            {initials}
          </div>

        )}

      </div>

      <div className={styles.memberName}>
        {member.displayName}
      </div>

      {member.jobTitle && (

        <div className={styles.memberJobTitle}>
          {member.jobTitle}
        </div>

      )}

    </div>
  );
};

function getInitials(
  displayName?: string
): string {

  if (!displayName) {
    return "?";
  }

  const parts =
    displayName
      .trim()
      .split(/\s+/);

  if (parts.length === 1) {

    return parts[0]
      .substring(0, 2)
      .toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}

export default MemberCard;