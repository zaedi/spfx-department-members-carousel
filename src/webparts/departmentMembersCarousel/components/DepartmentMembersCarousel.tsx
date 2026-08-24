import * as React from "react";
import { useEffect, useMemo, useState } from "react";

import styles from "./DepartmentMembersCarousel.module.scss";

import MemberCard from "./MemberCard";

import { useMembers } from "../hooks/useMembers";
import { MemberService } from "../services/MemberService";

export interface IDepartmentMembersCarouselProps {
  department: string;
  description: string;
  backgroundColor: string;
  membersPerPage: number;
  memberService: MemberService;
}

const DepartmentMembersCarousel: React.FC<
  IDepartmentMembersCarouselProps
> = (props) => {

  /*
   * Retrieve department members from Microsoft Graph.
   */
  const {
    members,
    loading,
    error
  } = useMembers(
    props.memberService,
    props.department
  );

  /*
   * Current carousel page.
   *
   * Page numbering starts from 0.
   */
  const [currentPage, setCurrentPage] =
    useState<number>(0);

  /*
   * Calculate the total number of pages.
   */
  const totalPages = useMemo(() => {

    if (
      members.length === 0 ||
      props.membersPerPage <= 0
    ) {
      return 0;
    }

    return Math.ceil(
      members.length /
      props.membersPerPage
    );

  }, [
    members.length,
    props.membersPerPage
  ]);

  /*
   * Reset the carousel to the first page
   * when the department or members-per-page
   * configuration changes.
   */
  useEffect(() => {

    setCurrentPage(0);

  }, [
    props.department,
    props.membersPerPage
  ]);

  /*
   * Make sure the current page remains valid
   * when the number of members changes.
   */
  useEffect(() => {

    if (
      totalPages > 0 &&
      currentPage >= totalPages
    ) {

      setCurrentPage(
        totalPages - 1
      );

    }

  }, [
    currentPage,
    totalPages
  ]);

  /*
   * Calculate which members should be displayed
   * on the current page.
   */
  const startIndex =
    currentPage *
    props.membersPerPage;

  const visibleMembers =
    members.slice(
      startIndex,
      startIndex +
      props.membersPerPage
    );

  /*
   * Navigate to the previous page.
   */
  const goPrevious = (): void => {

    setCurrentPage(
      previousPage =>
        Math.max(
          previousPage - 1,
          0
        )
    );
  };

  /*
   * Navigate to the next page.
   */
  const goNext = (): void => {

    setCurrentPage(
      previousPage =>
        Math.min(
          previousPage + 1,
          totalPages - 1
        )
    );
  };

  /*
   * Navigate directly to a specific page.
   */
  const goToPage = (
    page: number
  ): void => {

    if (
      page >= 0 &&
      page < totalPages
    ) {

      setCurrentPage(page);

    }
  };

  /*
   * Render the carousel.
   */
  return (

    <section
      className={
        styles.departmentMembersCarousel
      }
      aria-label={
        props.description ||
        "Department Members"
      }
      style={{
        backgroundColor:
          /^#[0-9A-Fa-f]{6}$/.test(
            props.backgroundColor || ""
          )
            ? props.backgroundColor
            : "#1B1B1B"
      }}
    >

      {/* Header */}

      <div
        className={styles.sectionTitle}
      >
        {
          props.description ||
          "Department Members"
        }
      </div>


      {/* Loading */}

      {loading && (

        <div
          className={styles.statusMessage}
          role="status"
        >
          Loading department members...
        </div>

      )}


      {/* Error */}

      {!loading &&
       error && (

        <div
          className={styles.statusMessage}
          role="alert"
        >
          {error}
        </div>

      )}


      {/* Empty */}

      {!loading &&
       !error &&
       members.length === 0 && (

        <div
          className={styles.statusMessage}
        >
          No members found for this department.
        </div>

      )}


      {/* Carousel */}

      {!loading &&
       !error &&
       members.length > 0 && (

        <div
          className={styles.carouselContainer}
        >

          {/* Previous Button */}

          <button
            type="button"
            className={styles.carouselButton}
            onClick={goPrevious}
            disabled={
              currentPage === 0
            }
            aria-label={
              "Previous department members"
            }
          >
            &#8249;
          </button>


          {/* Members Viewport */}

          <div
            className={styles.membersViewport}
          >

            <div
              className={styles.membersRow}
            >

              {visibleMembers.map(
                member => (

                  <MemberCard
                    key={member.id}
                    member={member}
                    memberService={
                      props.memberService
                    }
                  />

                )
              )}

            </div>

          </div>


          {/* Next Button */}

          <button
            type="button"
            className={styles.carouselButton}
            onClick={goNext}
            disabled={
              currentPage ===
              totalPages - 1
            }
            aria-label={
              "Next department members"
            }
          >
            &#8250;
          </button>

        </div>

      )}


      {/* Pagination Dots */}

      {!loading &&
       !error &&
       totalPages > 1 && (

        <div
          className={styles.pagination}
          role="tablist"
          aria-label={
            "Department member pages"
          }
        >

          {Array.from(
            {
              length: totalPages
            },
            (_, index) => (

              <button
                key={index}
                type="button"
                className={
                  index === currentPage
                    ? styles.paginationDotActive
                    : styles.paginationDot
                }
                onClick={() =>
                  goToPage(index)
                }
                role="tab"
                aria-selected={
                  index === currentPage
                }
                aria-label={
                  `Go to member page ${
                    index + 1
                  }`
                }
              />

            )
          )}

        </div>

      )}

    </section>

  );
};

export default DepartmentMembersCarousel;