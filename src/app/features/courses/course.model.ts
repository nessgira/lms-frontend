/** A course, as returned by the backend (`CourseDto`). */
export interface Course {
  id: string;
  name: string;
}

/** Body of `POST /api/courses` (`CreateCourseRequest`). */
export interface CreateCourseRequest {
  name: string;
}

/** Body of `PUT /api/courses/{id}` (`UpdateCourseRequest`). */
export interface UpdateCourseRequest {
  name: string;
}
