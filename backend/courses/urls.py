from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path('categories/', views.CategoryListCreateView.as_view(), name='category-list'),

    # Courses
    path('courses/', views.CourseListCreateView.as_view(), name='course-list'),
    path('courses/<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),

    # Lessons (nested)
    path('courses/<int:course_pk>/lessons/', views.LessonListCreateView.as_view(), name='lesson-list'),
    path('courses/<int:course_pk>/lessons/<int:pk>/', views.LessonDetailView.as_view(), name='lesson-detail'),

    # Quizzes (nested)
    path('courses/<int:course_pk>/quizzes/', views.QuizListCreateView.as_view(), name='quiz-list'),
    path('courses/<int:course_pk>/quizzes/<int:pk>/', views.QuizDetailView.as_view(), name='quiz-detail'),

    # Enrollments
    path('courses/<int:course_pk>/enroll/', views.EnrollView.as_view(), name='enroll'),
    path('courses/<int:course_pk>/enrollments/', views.CourseEnrollmentsView.as_view(), name='course-enrollments'),
    path('my-courses/', views.MyEnrollmentsView.as_view(), name='my-courses'),

    # Progress
    path('lessons/<int:lesson_pk>/complete/', views.LessonProgressView.as_view(), name='lesson-complete'),

    # Quiz Attempts
    path('quizzes/<int:quiz_pk>/attempt/', views.QuizAttemptView.as_view(), name='quiz-attempt'),
    path('quizzes/<int:quiz_pk>/results/', views.TeacherQuizResultsView.as_view(), name='quiz-results'),
]
