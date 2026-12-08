import { createApi } from "@reduxjs/toolkit/query/react";

import axiosBaseQuery from "@/utils/axiosBaseQuery";

import { parseResponse, removeLinks } from "@/utils/parseResponse";
// ----------------------------------------------
export const accountsApi = createApi({
  reducerPath: "accounts",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["LibraryUsers", "LibraryUser"],
  endpoints: (builder) => ({
    getAccounts: builder.query({
      query: (query = null, pageNumber = 1, pageSize = 12) => {
        let queryVal = query ? `&query=${query}` : "";
        return {
          url: `/libraries?pageNumber=${pageNumber}&pageSize=${pageSize}${queryVal}`,
          method: "get",
        };
      },
      transformResponse: (response) => parseResponse(response),
    }),
    getWriters: builder.query({
      query: ({ libraryId, query = null, pageNumber = 1, pageSize = 12 }) => {
        let queryVal = query ? `&query=${query}` : "";
        return {
          url: `/libraries/${libraryId}/writers?pageNumber=${pageNumber}&pageSize=${pageSize}${queryVal}`,
          method: "get",
        };
      },
      transformResponse: (response) => parseResponse(response),
    }),
    getLibraryUsers: builder.query({
      query: ({ libraryId, query = null, pageNumber = 1, pageSize = 12 }) => {
        let queryVal = query ? `&query=${query}` : "";
        return {
          url: `/libraries/${libraryId}/users?pageNumber=${pageNumber}&pageSize=${pageSize}${queryVal}`,
          method: "get",
        };
      },
      transformResponse: (response) => parseResponse(response),
      providesTags: ["LibraryUsers"],
    }),
    getLibraryUser: builder.query({
      query: ({ libraryId, userId }) => ({
        url: `/libraries/${libraryId}/users/${userId}`,
        method: "get",
      }),
      transformResponse: (response) => parseResponse(response),
      providesTags: ["LibraryUser"],
    }),
    inviteLibraryUser: builder.mutation({
      query: ({ libraryId, payload }) => ({
        url: `/accounts/invite/library/${libraryId}`,
        method: "post",
        data: removeLinks(payload),
      }),
      invalidatesTags: ["LibraryUsers"],
    }),
    updateLibraryUser: builder.mutation({
      query: ({ libraryId, userId, payload }) => ({
        url: `/libraries/${libraryId}/users/${userId}`,
        method: "put",
        data: removeLinks(payload),
      }),
      invalidatesTags: ["LibraryUsers", "LibraryUser"],
    }),
    removeLibraryUser: builder.mutation({
      query: ({ user }) => ({
        url: user.links.delete,
        method: "delete",
      }),
      invalidatesTags: ["LibraryUsers", "LibraryUser"],
    }),
    resendInvitation: builder.mutation({
      query: ({ email }) => ({
        url: `/accounts/invitations`,
        method: "post",
        data: { email },
      }),
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useGetWritersQuery,
  useLazyGetWritersQuery,
  useGetLibraryUsersQuery,
  useGetLibraryUserQuery,
  useInviteLibraryUserMutation,
  useUpdateLibraryUserMutation,
  useRemoveLibraryUserMutation,
  useResendInvitationMutation,
} = accountsApi;
