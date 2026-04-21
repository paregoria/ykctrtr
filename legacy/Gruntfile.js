/*var grunt = require('grunt');*/
module.exports = function(grunt) {
  grunt.initConfig({
    clean: ['client_dest'],
    copy: {
      main: {
        files: [
          // makes all src relative to cwd
          {expand: true, cwd: 'client/', src: ['**'], dest: 'client_dest/'},
        ],
      },
    },
    cssmin: {
      target: {
        files: [{
          expand: true,
          cwd: 'client_dest',
          src: ['**/*.css', '!**/*.min.css'],
          dest: 'client_dest',
          ext: '.css'
        }]
      }
    },
    uglify: {
      dist: {
        files: [{
          expand: true,
          cwd: 'client_dest',
          src: '**/*.js',
          dest: 'client_dest'
        }]
      }
    },
    htmlmin: {                                     // Task
      dist: {                                      // Target
        options: {                                 // Target options
          removeComments: true,
          collapseWhitespace: true
        },
        files: [{
            expand: true,
            cwd: 'client_dest',
            src: [ '**/*.html' ],
            dest: 'client_dest',
            filter: 'isFile'
        }]
      }
    }
  });

  grunt.loadNpmTasks('grunt-contrib-clean');
  grunt.loadNpmTasks('grunt-contrib-copy');
  grunt.loadNpmTasks('grunt-contrib-cssmin');
  //grunt.loadNpmTasks('grunt-contrib-uglify');
  grunt.loadNpmTasks('grunt-contrib-uglify-es');
  grunt.loadNpmTasks('grunt-contrib-htmlmin');

  grunt.registerTask('heroku:production', ['clean', 'copy']);
  //grunt.registerTask('heroku:production', ['clean', 'copy', 'cssmin', 'uglify']);
  //grunt.registerTask('heroku:production', ['clean', 'copy', 'htmlmin:dist']);
};

