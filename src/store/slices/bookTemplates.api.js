import { createApi } from "@reduxjs/toolkit/query/react";

import axiosBaseQuery from "@/utils/axiosBaseQuery";
import { parseResponse, removeLinks } from "@/utils/parseResponse";
// ----------------------------------------------
export const bookTemplatesApi = createApi({
  reducerPath: "bookTemplates",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["BookTemplates"],
  endpoints: (builder) => ({
    getBookTemplates: builder.query({
      query: ({ libraryId }) => ({
        url: `/libraries/${libraryId}/booktemplates`,
        method: "get",
      }),
      transformResponse: (response) => parseResponse(response),
      providesTags: ["BookTemplates"],
    }),
    getBookTemplateById: builder.query({
      query: ({ libraryId, templateId }) => ({
        url: `/libraries/${libraryId}/booktemplates/${templateId}`,
        method: "get",
      }),
      transformResponse: (response) => parseResponse(response),
      providesTags: ["BookTemplates"],
    }),
    addBookTemplate: builder.mutation({
      query: ({ libraryId, payload }) => ({
        url: `/libraries/${libraryId}/booktemplates`,
        method: "POST",
        data: removeLinks(payload),
      }),
      transformResponse: (response) => parseResponse(response),
      invalidatesTags: ["BookTemplates"],
    }),
    updateBookTemplate: builder.mutation({
      query: ({ libraryId, templateId, payload }) => ({
        url: `/libraries/${libraryId}/booktemplates/${templateId}`,
        method: "PUT",
        data: removeLinks(payload),
      }),
      transformResponse: (response) => parseResponse(response),
      invalidatesTags: ["BookTemplates"],
    }),
    deleteBookTemplate: builder.mutation({
      query: ({ libraryId, templateId }) => ({
        url: `/libraries/${libraryId}/booktemplates/${templateId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BookTemplates"],
    }),
    updateBookTemplateFile: builder.mutation({
      query: ({ libraryId, templateId, payload }) => {
        const formData = new FormData();
        formData.append("file", payload, payload.fileName);
        return {
          url: `/libraries/${libraryId}/booktemplates/${templateId}/file`,
          method: "PUT",
          data: formData,
          formData: true,
          headers: {
            "content-type": "multipart/form-data",
          },
        };
      },
      invalidatesTags: ["BookTemplates"],
    }),
  }),
});

export const {
  useGetBookTemplatesQuery,
  useLazyGetBookTemplatesQuery,
  useGetBookTemplateByIdQuery,
  useAddBookTemplateMutation,
  useUpdateBookTemplateMutation,
  useDeleteBookTemplateMutation,
  useUpdateBookTemplateFileMutation,
} = bookTemplatesApi;
