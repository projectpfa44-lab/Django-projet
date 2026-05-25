from django.contrib import admin
from .models import Category, Course, Lesson, Quiz, Question, Answer, Enrollment, QuizAttempt

admin.site.register(Category)
admin.site.register(Lesson)
admin.site.register(Answer)
admin.site.register(Enrollment)
admin.site.register(QuizAttempt)

class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0

class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 4

class QuestionInline(admin.StackedInline):
    model = Question
    extra = 0

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['title', 'teacher', 'category', 'level', 'is_published', 'enrolled_count']
    list_filter = ['level', 'is_published', 'category']
    inlines = [LessonInline]

@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    inlines = [QuestionInline]

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    inlines = [AnswerInline]
