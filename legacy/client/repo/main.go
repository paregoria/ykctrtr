package main

import (
        "fmt"
        "net/http"
        "encoding/json"
        "io/ioutil"
        "io"
        "bufio"
        //"os"
    )



/*
{
    "bridge.template": {
        currentVersion: "0.1",
        versionList: {
            "0.1": [
                {
                    type: ""
                    url: ""
                }
            ]
        }
    }
}
*/

/*
type RepositoryPackageFileJson struct {
    Type            string `json:"type"`
    Url             string `json:"url"`
}
*/

type RepositoryResourceJson struct {
    ResourceName         string `json:"resourceName"`
    CurrentVersion  string `json:"currentVersion"`
    VersionList     map[string][]ResourceFileJson `json:"versionList"`
}
//type RepositoryMap map[string]RepositoryResourceJson


type ReqResourceJson struct {
    ResourceName    string `json:"resourceName"`
    Version         string `json:"version"`
}

type ResResourceJson struct {
    Status          int `json:"status"`
    Code            string `json:"code"`
    ResourceName    string `json:"resourceName"`
    Version         string `json:"version"`
    Files           []ResourceFileJson `json:"files"`
    
    RepositoryData  map[string]RepositoryResourceJson `json:"repositoryData"`
}

type ResourceFileJson struct {
    Version         string `json:"version"`
    Date            string `json:"date"`
    Type            string `json:"type"`
    CdnUrl          string `json:"url"`
    Cache           bool `json:"cache"`
    Option          bool `json:"option"`
    Dependencies    []ReqResourceJson `json:"dependencies"`
}


func resourceFindRequest(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Access-Control-Allow-Origin", "*")
    //fmt.Fprintf(w, "Hello, World!")
    
    
    res := ResResourceJson{Status: 0, Code: "OK"}
    request := ""

    // JSON return
    defer func() {
        // result
        outjson,err := json.Marshal(res)
        if err != nil {
            fmt.Println(err) //TODO: change to log
        }
        fmt.Println(string(outjson));
        
        
        //w.Header().Set("Content-Type", "application/json")
        fmt.Fprint(w, string(outjson))
    }()
    
    
    // type check
    if r.Method != "POST" {
        fmt.Println(r.Method);
        res.Status = 1
        res.Code = "Not POST method"
        return
    }
    
    
    //repositoryFile, err := os.Open("repository.json")
    repositoryFile, err := ioutil.ReadFile("repository.json")
    if err != nil {
        res.Status = 1
        res.Code = "Not Exist repository file"
        return
    }
    fmt.Println(string(repositoryFile));
    
    var repoMap map[string]RepositoryResourceJson //RepositoryMap
    err = json.Unmarshal(repositoryFile, &repoMap)
    if err != nil {
        res.Status = 2
        res.Code = "Parsing repository file error."
        
        fmt.Println(err);
        return
    }
    
    // request body
    rb := bufio.NewReader(r.Body)
    for {
        s, err := rb.ReadString('\n')
        request = request + s
        if err == io.EOF { break }
    }
    
        
    fmt.Println(string(request));
    if request == "" {
        //res.Status = 0
        //req := &repositoryFile
        res.RepositoryData = repoMap
        return 
    }
    
    
    // JSON parse
    var req ReqResourceJson
    b := []byte(request)
    err = json.Unmarshal(b, &req)
    if err != nil {
        res.Status = 2
        res.Code = "JSON parse error."
        fmt.Println(err);
        return
    }
    
    resourceName := req.ResourceName;
    resourceJson := repoMap[resourceName]
    var version string
    if req.Version != "" {
        version = req.Version 
    } else {
        version = resourceJson.CurrentVersion
    }
    resourceFiles := resourceJson.VersionList[version]
    
    res.ResourceName = resourceName
    res.Version = version
    res.Files = resourceFiles
    //return
}

func main() {
    
    http.HandleFunc("/find",  resourceFindRequest)
    
    changeHeaderThenServe := func(h http.Handler) http.HandlerFunc { 
        return func(w http.ResponseWriter, r *http.Request) { 
          // Set some header. 
          //w.Header().Add("Keep-Alive", "300")
          w.Header().Set("Access-Control-Allow-Origin", "*")
          // Serve with the actual handler. 
          h.ServeHTTP(w, r) 
        } 
    } 

    //http.Handle("/", changeHeaderThenServe(http.FileServer(http.Dir("files")))) 
    
    
    fs := http.FileServer(http.Dir("/workspace/bridgebuilder/repository/"))
    http.Handle("/repo/", http.StripPrefix("/repo/", changeHeaderThenServe(fs)))

    // do serve
    err := http.ListenAndServe(":3000", nil)

    // error abort
    if err != nil {
        fmt.Println(err)
    }
}