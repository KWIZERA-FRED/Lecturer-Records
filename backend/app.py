
from flask import Flask, jsonify, request # type: ignore
from flask_cors import CORS # type: ignore

from config import Config
from models import db, Lecture

app = Flask(__name__)
app.config.from_object(Config)

CORS(app)

db.init_app(app)


@app.route("/")
def home():
    return jsonify({
        "message": "Lecture Management API is running"
    })


# CREATE AND READ LECTURES

@app.route("/api/lectures", methods=["GET"])
def get_lectures():
    lectures = Lecture.query.order_by(
        Lecture.id.desc()
    ).all()

    return jsonify([
        lecture.to_dict() for lecture in lectures
    ])


@app.route("/api/lectures", methods=["POST"])
def add_lecture():
    data = request.get_json() or {}

    required_fields = [
        "title",
        "lecturer_name",
        "course_code",
        "department",
        "semester"
    ]

    for field in required_fields:
        if not str(data.get(field, "")).strip():
            return jsonify({
                "error": f"{field} is required"
            }), 400

    lecture = Lecture(
        title=data["title"].strip(),
        lecturer_name=data["lecturer_name"].strip(),
        course_code=data["course_code"].strip(),
        department=data["department"].strip(),
        semester=data["semester"].strip()
    )

    db.session.add(lecture)
    db.session.commit()

    return jsonify(lecture.to_dict()), 201


# UPDATE LECTURE

@app.route("/api/lectures/<int:id>", methods=["PUT"])
def update_lecture(id):
    lecture = db.session.get(Lecture, id)

    if not lecture:
        return jsonify({
            "error": "Lecture not found"
        }), 404

    data = request.get_json() or {}

    fields = [
        "title",
        "lecturer_name",
        "course_code",
        "department",
        "semester"
    ]

    for field in fields:
        if field in data:
            value = str(data[field]).strip()

            if not value:
                return jsonify({
                    "error": f"{field} cannot be empty"
                }), 400

            setattr(lecture, field, value)

    db.session.commit()

    return jsonify(lecture.to_dict())


# DELETE LECTURE

@app.route("/api/lectures/<int:id>", methods=["DELETE"])
def delete_lecture(id):
    lecture = db.session.get(Lecture, id)

    if not lecture:
        return jsonify({
            "error": "Lecture not found"
        }), 404

    db.session.delete(lecture)
    db.session.commit()

    return jsonify({
        "message": "Lecture deleted successfully"
    })


# CREATE DATABASE TABLES

with app.app_context():
    db.create_all()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
