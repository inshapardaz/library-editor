import { Navigate, useParams } from "react-router-dom";

// -----------------------------------------
// User management moved into the library admin page's "Users" tab -- this keeps old links
// and bookmarks to the standalone users page working instead of 404ing.
const UsersRedirectPage = () => {
    const { libraryId } = useParams();

    return <Navigate to={`/libraries/${libraryId}/edit?tab=users`} replace />;
}

export default UsersRedirectPage;
