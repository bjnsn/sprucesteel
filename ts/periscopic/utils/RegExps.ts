/**
 * Utility for manipulating Regular Expression patterns
 * @author Brett Johnson
 */

var rgx = {

    /**
     * Escape the regular expression string
     */
    /**
     * Escape the regular expression string so that none of its characters are used for character classes, operators, grouping, alternation, etc.
     * @see  http://stackoverflow.com/questions/3446170/escape-string-for-use-in-javascript-regex
     * @method escape
     * @param  {String} str The string to escape
     * @return {String}     The string that can safely be used in a RegExp.
     */
    escape: function(str) {
      return str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
    }
  };

export = rgx;
