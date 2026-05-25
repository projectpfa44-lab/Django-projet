#!/bin/bash
# EduFlow Backend Setup Script

echo "🎓 EduFlow — Setup Backend Django"
echo "================================="

cd "$(dirname "$0")/backend"

# Create virtual environment
echo "📦 Création de l'environnement virtuel..."
python3 -m venv venv
source venv/bin/activate

# Install dependencies
echo "📥 Installation des dépendances..."
pip install -r requirements.txt

# Run migrations
echo "🗄️  Application des migrations..."
python manage.py makemigrations users
python manage.py makemigrations courses
python manage.py migrate

# Create superuser
echo ""
echo "👤 Création du superadmin..."
python manage.py shell -c "
from users.models import User
if not User.objects.filter(email='admin@eduflow.ma').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@eduflow.ma',
        password='admin123',
        role='admin',
        first_name='Super',
        last_name='Admin'
    )
    print('✅ Superadmin créé : admin@eduflow.ma / admin123')
else:
    print('ℹ️  Superadmin déjà existant')
"

# Create sample data
echo "📚 Création des données d'exemple..."
python manage.py shell -c "
from users.models import User
from courses.models import Category, Course, Lesson, Quiz, Question, Answer

# Categories
cats = [
    ('Programmation', 'Apprenez à coder', '💻'),
    ('Design', 'UI/UX et graphisme', '🎨'),
    ('Marketing', 'Marketing digital', '📣'),
    ('Data Science', 'Analyse de données', '📊'),
]
created_cats = []
for name, desc, icon in cats:
    c, _ = Category.objects.get_or_create(name=name, defaults={'description': desc, 'icon': icon})
    created_cats.append(c)

# Teacher
teacher, _ = User.objects.get_or_create(
    email='teacher@eduflow.ma',
    defaults={
        'username': 'teacher1',
        'first_name': 'Marie',
        'last_name': 'Dupont',
        'role': 'teacher',
    }
)
teacher.set_password('teacher123')
teacher.save()

# Student
student, _ = User.objects.get_or_create(
    email='student@eduflow.ma',
    defaults={
        'username': 'student1',
        'first_name': 'Ahmed',
        'last_name': 'Benali',
        'role': 'student',
    }
)
student.set_password('student123')
student.save()

# Sample course
if not Course.objects.filter(title='Introduction à Python').exists():
    course = Course.objects.create(
        title='Introduction à Python',
        description='Apprenez les bases de la programmation Python depuis zéro. Ce cours vous guidera pas à pas à travers les concepts fondamentaux.',
        teacher=teacher,
        category=created_cats[0],
        level='beginner',
        is_published=True,
    )
    Lesson.objects.create(course=course, title='Variables et types', content='Python utilise des variables dynamiques. Vous pouvez stocker des entiers, des chaînes, des flottants et des booléens.\n\nExemple:\nnom = \"Alice\"\nage = 25\nprix = 19.99\nestActif = True', order=1, duration_minutes=15)
    Lesson.objects.create(course=course, title='Conditions et boucles', content='Les structures de contrôle permettent de diriger l\'exécution du programme.\n\nif age >= 18:\n    print(\"Majeur\")\nelse:\n    print(\"Mineur\")', order=2, duration_minutes=20)
    Lesson.objects.create(course=course, title='Fonctions', content='Les fonctions permettent de réutiliser du code.\n\ndef saluer(nom):\n    return f\"Bonjour, {nom} !\"\n\nprint(saluer(\"Alice\"))', order=3, duration_minutes=25)

    quiz = Quiz.objects.create(course=course, title='Quiz Python Basics', passing_score=60)
    q1 = Question.objects.create(quiz=quiz, text='Quelle est la syntaxe correcte pour afficher \"Hello World\" en Python ?', order=1)
    Answer.objects.create(question=q1, text='print(\"Hello World\")', is_correct=True)
    Answer.objects.create(question=q1, text='echo \"Hello World\"', is_correct=False)
    Answer.objects.create(question=q1, text='console.log(\"Hello World\")', is_correct=False)
    Answer.objects.create(question=q1, text='printf(\"Hello World\")', is_correct=False)

    q2 = Question.objects.create(quiz=quiz, text='Quel symbole est utilisé pour les commentaires en Python ?', order=2)
    Answer.objects.create(question=q2, text='#', is_correct=True)
    Answer.objects.create(question=q2, text='//', is_correct=False)
    Answer.objects.create(question=q2, text='--', is_correct=False)
    Answer.objects.create(question=q2, text='/*', is_correct=False)
    
    print('✅ Données d\'exemple créées')
else:
    print('ℹ️  Données déjà existantes')
"

echo ""
echo "✅ Setup terminé !"
echo ""
echo "📋 Comptes créés :"
echo "   Admin    : admin@eduflow.ma / admin123"
echo "   Enseignant: teacher@eduflow.ma / teacher123"
echo "   Étudiant  : student@eduflow.ma / student123"
echo ""
echo "🚀 Pour démarrer le serveur :"
echo "   source venv/bin/activate"
echo "   python manage.py runserver"
